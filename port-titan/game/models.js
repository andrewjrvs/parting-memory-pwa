// People, weapons and objects as 3D models: loading, animations, hair and cloth, outfits.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- models ---------- */
const amberM=bas(0xffb03a),redM=bas(0xff3a2a);
function limb(g,m,x,y,z,sx,sy,sz){const p=new THREE.Group();p.position.set(x,y,z);add(p,G.box,m,0,-sy/2,0,sx,sy,sz);g.add(p);return p;}
// Weapon models shared by every origin and by enemies. Each file is already in hand space:
// origin at the grip, barrel or blade along -Y, top of the weapon along +Z. A weapon with no file keeps its simple shape.
// hilt is the arc saber without its blade, which is light and drawn here. knife is one of a pair, and grenade is the thrown one.
const WEAPON_FILES={pistol:'pistol.gltf.json',plasma:'plasma.gltf.json',rifle:'rifle.gltf.json',machinegun:'machinegun.gltf.json',shotgun:'shotgun.gltf.json',launcher:'launcher.gltf.json',hilt:'hilt.gltf.json',sword:'sword.gltf.json',knife:'knife.gltf.json',grenade:'grenade.gltf.json'},WEAPON_MODEL={},WEAPON_REV=2;let loaderReady=null,armsReady=null,weaponsReady=null,getShip=null;
// Models of objects. Each file is packs/props/<kind>.gltf.json, standing on the ground at the middle of its tile with the front along +Z. An object keeps its
// simple shape until its model has loaded, or for good if there is none. Those in PROP_TYPES are types of object and load when a story starts; the furniture that
// placeSet() asks for with modelOr() is fetched the first time a floor has it.
const PROP_TYPES=['crate','med','terminal'],PROP_AT={arcade:[0,0,-1.2],arcadeduo:[0,0,-1.15],arcaderacer:[0,0,-1.2],piano:[0,0,-.52],controldesk:[0,0,-.87],stall:[0,0,.15],minecart:[0,.1,0],picsaturn:[0,1.36,-1.9],picvenus:[0,1.2,-1.9],picadmiral:[0,1.15,-1.9],piccomet:[0,1.25,-1.9],picroses:[0,1.35,-1.9]},PROP_MODEL={},propJobs={};let getProp=null,getArms=null;const wantProp=k=>objectLoader().then(()=>getProp&&getProp(k)).catch(()=>{});
// Gets getProp() and getShip() ready, which each load one model.
function objectLoader(){
  return loaderReady||(loaderReady=(async()=>{try{await needGLTF();}catch(e){return;}
    const one=async(dir,file,into,name)=>{try{const key=dir+'-'+WEAPON_REV+'-'+file;let text=await modelStore.get(key),g=null;
      if(text)try{g=await parseModel(text,file);}catch(e){g=null;}
      if(!g){const r=await fetch('packs/'+dir+'/'+file);if(!r.ok)return;text=await r.text();g=await parseModel(text,file);modelStore.put(key,text);for(let r=WEAPON_REV-1;r>0;r--)modelStore.drop(dir+'-'+r+'-'+file);}
      g.scene.traverse(o=>{const m=o.material;if(!m)return;if(m.metalnessMap&&m.metalness>.3)m.metalness=.3;
        // ships are seen in dim docks and in open space, so they carry a little of their own light
        if(dir==='ships'&&m.map&&m.emissive){m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=SHIP_FILES[name]?.4:.75;m.needsUpdate=true;}
        // objects are used in dark rooms, so they are never quite black, and pictures on a wall can be made out
        if(dir==='props'&&m.map&&m.emissive){m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=PT_DATA.PICTURES.includes(name)?.6:.3;m.needsUpdate=true;}});if(dir!=='weapons')AHEAD.look(g.scene);into[name]=g.scene;}catch(e){}};
    getProp=k=>propJobs[k]||(propJobs[k]=one('props',k+'.gltf.json',PROP_MODEL,k).then(()=>{if(!PROP_MODEL[k])delete propJobs[k];}));
    getArms=()=>Promise.all(Object.keys(WEAPON_FILES).map(w=>one('weapons',WEAPON_FILES[w],WEAPON_MODEL,w)));
    const jobs={};getShip=async k=>{shipUsed[k]=placeNo;if(SHIP_MODEL[k])return;await(jobs[k]||(jobs[k]=one('ships',SHIP_FILES[k]||((PT_DATA.CRAFT[k]||{}).file||k)+'.gltf.json',SHIP_MODEL,k).finally(()=>{delete jobs[k];})));for(let i=shipHolders.length-1;i>=0;i--){const h=shipHolders[i];if(h.userData.ship.kind===k)fillShip(h);}};
    })());
}
// What every story needs: the weapons, the usual objects and the usual ships. The title screen does without them, so they load when a story starts.
// loadArms() is for the weapons alone, which have to be there before somebody is drawn who may hold one.
const loadArms=()=>armsReady||(armsReady=objectLoader().then(()=>getArms&&getArms()));
function loadWeapons(){
  return weaponsReady||(weaponsReady=objectLoader().then(async()=>{if(!getProp)return;await Promise.all([loadArms(),...PROP_TYPES.map(getProp)]);for(const k in SHIP_FILES)wantShip(k);}));
}
const brassG=new THREE.TorusGeometry(.62,.2,8,18);
const kitM=lam(0xe8eef0),kitX=bas(0x2fbf78);
const bladeGlow=(color,opacity)=>new THREE.MeshBasicMaterial({color,opacity,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const brassM=lam(0xc8922e);
// Brass knuckles on a hand that handRig() has measured: a ring round the first joint of each finger, which follows it as the fist closes, with a stud on the back.
function brassOn(rig){
  if(!rig)return[];const F=rig.fingers,at=f=>F[f][0].getWorldPosition(new THREE.Vector3()),s=at('index').distanceTo(at('pinky'))/3,out=[];
  for(const f of['index','middle','ring','pinky']){if(!F[f])continue;const[b,next]=F[f],g=new THREE.Group(),to=next.position.clone().normalize(),back=rig.back.clone().applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()).invert());
    back.addScaledVector(to,-back.dot(to)).normalize();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(back,to),back,to));g.position.copy(next.position).multiplyScalar(.45);g.scale.setScalar(s/(b.getWorldScale(new THREE.Vector3()).x||1));
    add(g,brassG,brassM,0,0,0,1,1,1);add(g,G.box,brassM,0,.8,0,.98,.42,.8);b.add(g);out.push(g);}
  return out;
}
function weaponMesh(arm,w,acc,grip){
  // A shoulder weapon on a simple figure sits on the shoulder of the weapon arm and points forward.
  if(WEAPONS[w]&&WEAPONS[w].shoulder&&grip!=='mount'&&arm.parent){const mt=new THREE.Group();mt.position.copy(arm.position);mt.position.y+=.16;arm.parent.add(mt);arm=mt;grip='mount';}
  if(WEAPONS[w]&&WEAPONS[w].pair)w=WEAPONS[w].pair;
  if(WEAPON_MODEL[w]){const m=WEAPON_MODEL[w].clone(true);if(grip==='mount')m.rotation.x=-Math.PI/2;else m.position.set(0,grip||-.6,.03);arm.add(m);return;}
  if(grip==='mount'){const t=new THREE.Group(),u=new THREE.Group();t.rotation.x=-Math.PI/2;u.position.y=.8;t.add(u);arm.add(t);add(u,G.cyl,gunM,0,-.8,0,.11,.95,.11);add(u,G.cyl,darkM,0,-1.25,0,.13,.1,.13);return;}
  if(w==='rifle'||w==='machinegun'||w==='shotgun')add(arm,G.box,gunM,0,-.85,.03,.07,.72,.09);
  else if(w==='launcher'){add(arm,G.cyl,gunM,0,-.8,.03,.1,.62,.1);add(arm,G.cyl,darkM,0,-1.1,.03,.12,.08,.12);}
  else if(w==='saber'){
    // the handle is long enough for two fists; the glow is a shell round the blade, so it follows the blade
    if(WEAPON_MODEL.hilt){const m=WEAPON_MODEL.hilt.clone(true);m.position.set(0,-.62,.03);arm.add(m);}
    else{add(arm,G.cyl,gunM,0,-.535,.03,.024,.29,.024);add(arm,G.cyl,darkM,0,-.675,.03,.042,.03,.042);}
    add(arm,G.sc,acc,0,-1.165,.03,.02,.95,.02);
    for(const[r,o]of[[.034,.35],[.058,.16]])add(arm,G.sc,bladeGlow(acc.color.getHex(),o),0,-1.165,.03,r,.95+r*.6,r);}
  else if(w==='sword'||w==='knife'){const l=w==='sword'?.95:.24,h=w==='sword'?.28:.13;add(arm,G.cyl,darkM,0,-.68+h/2,.03,.022,h,.022);add(arm,G.box,gunM,0,-.68,.03,.03,.03,w==='sword'?.2:.07);add(arm,G.box,steelM,0,-.695-l/2,.03,.012,l,.05);}
  else if(w==='knuckle'){for(let i=0;i<4;i++)add(arm,brassG,brassM,(i-1.5)*.024,-.6,.03,.024,.024,.024);for(let i=0;i<4;i++)add(arm,G.box,brassM,(i-1.5)*.024,-.583,.03,.018,.009,.016);add(arm,G.box,brassM,0,-.632,.03,.075,.012,.016);}
  else if(w==='grenade')add(arm,G.ball,darkM,0,-.62,.03,.06);
  else if(w==='medkit'){
    // the handle is at the grip and runs front to back, and the case hangs below the fist
    const c=new THREE.Group();c.position.set(0,grip==null?-.6:grip,.03);arm.add(c);add(c,G.box,darkM,0,0,0,.028,.028,.15);for(const z of[-.068,.068])add(c,G.box,darkM,0,-.04,z,.024,.09,.02);
    add(c,G.box,kitM,0,-.19,0,.11,.21,.32);add(c,G.box,darkM,0,-.15,0,.114,.012,.324);for(const z of[-.1,.1])add(c,G.box,steelM,0,-.125,z,.122,.05,.03);
    for(const x of[-.056,.056]){add(c,G.box,kitX,x,-.215,0,.006,.11,.036);add(c,G.box,kitX,x,-.215,0,.006,.036,.11);}}
  else add(arm,G.box,gunM,0,-.7,.03,.08,.32,.1);
}
const PACKS={};
const packPick=h=>h&&h.pack&&PACKS[h.pack]&&PACKS[h.pack].chars[h.char]||null;
const packChar=h=>h&&h.pack&&PACKS[h.pack]&&PACKS[h.pack].chars[h.char]&&PACKS[h.pack].chars[h.char].gltf?PACKS[h.pack].chars[h.char]:null;
// Look 1 to 4 for every origin: generic, engineer, scientist, soldier. The generic model files are named colonist.
// Looks 5 and 6 are office clerks, 7 and 8 nobles and 9 the soldiers of a common army, for people in a story. 10 to 14 are Mia, one Terran woman in five outfits;
// she is drawn whatever origin and gender the story gives. The crew screen offers only the ones in CREW_LOOKS.
// Saves and stories hold the number of a look, so a new one goes at the end. Look 15 is the ninja. 16 to 25 are a swimsuit and a yoga outfit for each look of the crew,
// in every pack, but nothing offers them to the player yet. 26 to 28 are Dr. Kess, Old Marrow and Grandmother Brandt from Brotherhood, for any story.
// All of them are listed in data.js, and so is who is one person (onePerson()).
const MARS_LOOKS=PT_DATA.LOOKS.map(l=>l[0]),CREW_LOOKS=[[0,'Generic'],[1,'Engineer'],[2,'Scientist'],[14,'Ninja'],[3,'Soldier']],LAST_LOOK=MARS_LOOKS.length-1;
// Venusians are made of slime: skin and hair are one, and take one glossy color. Not so a model that the player uploaded, nor whoever is one person.
const slimy=h=>h.race==='venusian'&&!h.custom&&!PT_DATA.onePerson(h.look|0);
const MODEL_PACK={martian:'martians',saturnian:'saturnians',holo:'holos',venusian:'venusians',terran:'terrans',mercurian:'mercurians',jovian:'jovians',uranian:'uranians',neptunian:'neptunians'};
// Origins drawn from a bundled model pack: the look number picks the model, the gender picks its male or female version.
// Where a pack has no model for one gender of a look, the other gender's model is used.
// Drones and mechs have models of their own, in packs/foes: char in FOES names the one in its pack.json.
const isDrone=k=>!!FOES[k]&&FOES[k].model==='drone',isBeast=k=>!!FOES[k]&&FOES[k].model==='beast',isMachine=k=>!!FOES[k]&&FOES[k].model!=='soldier'&&!isBeast(k);
function ensurePack(d){if(d&&d.foe){d.pack='foes';d.char=d.foe;return;}if(storyModel(d)){d.pack='tale';d.char=d.tale;return;}if(ownModel(d)){d.pack='own';d.char=d.custom;return;}let id=d&&MODEL_PACK[d.race];if(!id)return;const n=clamp(d.look|0,0,LAST_LOOK),look=MARS_LOOKS[n],one=PT_DATA.onePerson(n),g=one?one[1]:d.gender==='m'?'m':'f';if(one)id=one[0];const P=PACKS[id];d.pack=id;d.char=look+'-'+g;if(P&&!P.chars[d.char]&&P.chars[look+'-'+(g==='m'?'f':'m')])d.char=look+'-'+(g==='m'?'f':'m');}
// A character of any origin can use a model the player uploaded instead: h.custom holds its id. PACKS.own lists the uploads,
// each read from this browser's storage the first time it is drawn. If it is not there (a save moved to another device,
// or a deleted upload), the character goes back to its origin and look.
PACKS.own={id:'own',name:'My models',chars:{}};
function ownModel(h){if(!h||!h.custom)return null;const C=PACKS.own.chars,c=C[h.custom]||(C[h.custom]={id:h.custom,name:'your model',lazy:true,own:true,gltf:null,show:[],tint:{}});return c.missing?null:c;}
// Models a story brings with it (story.models; see stories.js). They have a pack of their own, so a story cannot replace a bundled model.
// A character drawn with one has tale set to its id in PACKS.tale. If the file is not in this browser, the character's origin and look are drawn.
PACKS.tale={id:'tale',name:'Story models',chars:{}};
const TALES={files:new Map()},taleId=m=>[m.id,m.key,m.height||'',m.gender||''].join('|');
function useModels(st){const old=PACKS.tale.chars,C=PACKS.tale.chars={};
  for(const m of st&&Array.isArray(st.models)?st.models:[])if(m&&PTF.KEY.test(m.key||'')){const id=taleId(m),had=old[id];C[id]=had&&!had.missing?had:{id,name:String(m.name||m.id),lazy:true,own:true,tale:m.key,def:{height:+m.height||0,gender:m.gender},gltf:null,show:[],tint:{}};}}
function storyModel(h){const c=h&&h.tale&&PACKS.tale.chars[h.tale];return c&&!c.missing?c:null;}
async function loadTale(c){
  try{const r=TALES.files.get(c.tale)||((await DB.get('packs',PTF.FILE+c.tale))||{}).data;if(!r)throw new Error('');Object.assign(c,await OWN.read(r,c.name,c.def));return true;}
  catch(e){c.missing=true;c.failed=e.message||'The file for this story model is not in this browser.';return false;}}
// Everyone in a story is written the same way: an origin, a gender and a figure, which is the number of a look from 1.
const figureOf=w=>({race:MODEL_PACK[w.race]?w.race:'terran',gender:w.gender==='m'?'m':'f',look:clamp((w.figure|0)-1,0,LAST_LOOK)});
// Whoever stands on a floor, as buildHero draws them: one of the story's characters (who), one of the crew (crew), or a figure in colors of its own.
const personLook=(w,more)=>Object.assign(castOf(w.who)||(w.crew?{...w.crew}:null)||{...figureOf(w),...PT_OUTFIT.colors(w)},{unarmed:true},more);
// One of the story's characters (story.characters), as buildHero draws them. run.looks holds the models that "look" steps have changed.
function castOf(id){
  const c=id&&STORY&&Array.isArray(STORY.characters)&&STORY.characters.find(x=>x&&x.id===id);if(!c)return null;
  const now=run&&run.looks&&Object.prototype.hasOwnProperty.call(run.looks,id)?run.looks[id]:c.model,m=now&&Array.isArray(STORY.models)?STORY.models.find(x=>x&&x.id===now):null;
  return{who:id,called:c.name||'',...figureOf(c),tale:m&&m.key?taleId(m):'',...(c.lost?{lost:c.lost}:{}),...(c.hat?{hat:true}:{}),...(c.size?{size:c.size}:{})};
}
const rigged=h=>!!(h&&(h.foe||storyModel(h)||ownModel(h)||MODEL_PACK[h.race]));
let gltfReady=null;const mixers=[];let frameNo=0,placeNo=0;
function needGLTF(){
  const one=(ok,url)=>new Promise((res,rej)=>{if(ok())return res();const el=document.createElement('script');el.src=url;el.onload=()=>res();el.onerror=()=>rej(new Error('The 3D model loader could not be fetched. Check your connection and try again.'));document.head.append(el);});
  return gltfReady||(gltfReady=one(()=>!!THREE.GLTFLoader,'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js').then(()=>one(()=>!!THREE.SkeletonUtils,'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js')).catch(e=>{gltfReady=null;throw e;}));
}
const toDataURL=(bytes,type)=>new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(new Blob([bytes],{type}));});
// The browser's own reading of base64 is many times quicker, where it has one.
const b64bytes=uri=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(uri.slice(uri.indexOf(',')+1));const b=atob(uri.slice(uri.indexOf(',')+1)),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
// A text glTF keeps its mesh data and textures as data: links. The hosted page may not fetch those,
// so the mesh data is repacked into a binary .glb in memory and the textures are loaded as plain images.
// An uploaded .glb goes the same way, because the loader would otherwise fetch its textures from blob: links.
// A model's picture, unpacked away from the game's own work, so that walking stays smooth while people load. The older way is for browsers without it.
// half: at half the size, but no smaller than 512, which takes a quarter of the graphics memory. That is for relief, where it does not show.
async function pictureOf(uri,half){
  const as={premultiplyAlpha:'none',colorSpaceConversion:'none'};
  if(window.createImageBitmap)try{const im=await createImageBitmap(new Blob([b64bytes(uri)],{type:uri.slice(5,uri.indexOf(';'))}),as);if(!half||Math.min(im.width,im.height)<1024)return im;
    try{const small=await createImageBitmap(im,{...as,resizeWidth:im.width>>1,resizeHeight:im.height>>1,resizeQuality:'medium'});im.close();return small;}catch(e){return im;}}catch(e){}
  return new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=uri;});
}
async function parseModel(data,file){
  const bad=()=>new Error(file+' is not a model file the game can read.');let texJobs=[];const packed=typeof data==='string'?null:openGLB(data,bad);
  {let j;try{j=packed?packed.json:JSON.parse(data);}catch(e){throw bad();}
    if(packed)await tidyGLB(j,packed.bin);
    try{
      const bufs=packed?[packed.bin]:(j.buffers||[]).map(b=>{if(typeof b.uri!=='string'||b.uri.slice(0,5)!=='data:')throw bad();return b64bytes(b.uri);}),offs=[];let total=0;
      for(const u of bufs){offs.push(total);total+=u.length+(4-u.length%4)%4;}
      const bin=new Uint8Array(total);bufs.forEach((u,i)=>bin.set(u,offs[i]));
      for(const v of j.bufferViews||[]){v.byteOffset=(v.byteOffset||0)+offs[v.buffer||0];v.buffer=0;}
      j.buffers=[{byteLength:total}];
      const imgs=j.images||[],texs=j.textures||[],srcOf=t=>t&&texs[t.index]&&imgs[texs[t.index].source]&&imgs[texs[t.index].source].uri;
      (j.materials||[]).forEach((m,i)=>{if(!m.name)m.name='material_'+i;const pb=m.pbrMetallicRoughness||{},job={name:m.name,map:srcOf(pb.baseColorTexture),mr:srcOf(pb.metallicRoughnessTexture),normal:srcOf(m.normalTexture),nscale:m.normalTexture&&m.normalTexture.scale,emissive:srcOf(m.emissiveTexture),ao:srcOf(m.occlusionTexture)};
        delete pb.baseColorTexture;delete pb.metallicRoughnessTexture;delete m.normalTexture;delete m.emissiveTexture;delete m.occlusionTexture;if(job.map||job.mr||job.normal||job.emissive||job.ao)texJobs.push(job);});
      delete j.images;delete j.textures;delete j.samplers;
      let js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4,glb=new Uint8Array(12+8+js.length+jp+8+total),dv=new DataView(glb.buffer);
      dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,glb.length,true);dv.setUint32(12,js.length+jp,true);dv.setUint32(16,0x4E4F534A,true);glb.set(js,20);glb.fill(32,20+js.length,20+js.length+jp);
      dv.setUint32(20+js.length+jp,total,true);dv.setUint32(24+js.length+jp,0x004E4942,true);glb.set(bin,28+js.length+jp);data=glb.buffer;
    }catch(e){throw bad();}}
  const gltf=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(data,'',res,()=>rej(bad())));
  if(texJobs.length){
    const cache={},tex=(uri,half)=>uri?(cache[uri]||(cache[uri]=pictureOf(uri,half).then(im=>{if(!im)return null;const t=new THREE.Texture(im);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t;}))):Promise.resolve(null);
    const mats=new Set();gltf.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>mats.add(m));});
    for(const job of texJobs){const[map,mr,normal,emissive,ao]=await Promise.all([tex(job.map),tex(job.mr),tex(job.normal,true),tex(job.emissive),tex(job.ao)]);
      for(const m of mats)if(m.name===job.name){if(map){map.encoding=THREE.sRGBEncoding;m.map=map;}if(mr){m.metalnessMap=mr;m.roughnessMap=mr;}if(normal){m.normalMap=normal;const k=job.nscale==null?1:job.nscale;m.normalScale=new THREE.Vector2(k,-k);}if(emissive){emissive.encoding=THREE.sRGBEncoding;m.emissiveMap=emissive;}if(ao)m.aoMap=ao;m.needsUpdate=true;}}
  }
  await fitAnims(gltf);return gltf;
}
function openGLB(data,bad){
  const dv=new DataView(data);if(data.byteLength<20||dv.getUint32(0,true)!==0x46546C67||dv.getUint32(4,true)!==2)throw bad();
  let at=12,json=null,bin=new Uint8Array(0);while(at+8<=data.byteLength){const n=dv.getUint32(at,true),type=dv.getUint32(at+4,true);if(at+8+n>data.byteLength)throw bad();
    if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,at+8,n)));else if(type===0x004E4942)bin=new Uint8Array(data,at+8,n);at+=8+n;}
  if(!json)throw bad();return{json,bin};
}
// Gets a stranger's .glb into the shape parseModel expects: textures as data: images no larger than OWN_TEX, one name per material.
const OWN_TEX=1024;
async function tidyGLB(j,bin){
  const need=j.extensionsRequired||[];if(need.some(e=>/draco|meshopt/i.test(e)))throw new Error('This model is compressed. Export it again with mesh compression (Draco or Meshopt) turned off.');
  if(need.some(e=>/basisu/i.test(e)))throw new Error('This model uses KTX2 textures. Export it again with PNG or JPEG textures.');
  if((j.buffers||[]).some(b=>b.uri))throw new Error('This model keeps its data in separate files. Export it again as a single .glb.');
  for(const im of j.images||[]){if(im.bufferView==null){if(!/^data:/.test(im.uri||''))delete im.uri;}else{const v=j.bufferViews[im.bufferView];im.uri=await toDataURL(bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),im.mimeType||'image/png');delete im.bufferView;}
    if(im.uri)im.uri=await new Promise(res=>{const i=new Image();i.onerror=()=>res(null);i.onload=()=>{const k=OWN_TEX/Math.max(i.width,i.height);if(k>=1)return res(im.uri);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(im.mimeType==='image/jpeg'?c.toDataURL('image/jpeg',.9):c.toDataURL('image/png'));};i.src=im.uri;});}
  for(const t of j.textures||[]){const w=t.extensions&&t.extensions.EXT_texture_webp;if(w&&t.source==null)t.source=w.source;}
  (j.materials||[]).forEach((m,i)=>{m.name='own_'+i;const x=m.extensions||{},sg=x.KHR_materials_pbrSpecularGlossiness;
    if(sg)m.pbrMetallicRoughness={baseColorFactor:sg.diffuseFactor||[1,1,1,1],baseColorTexture:sg.diffuseTexture,metallicFactor:0,roughnessFactor:1-(sg.glossinessFactor==null?1:sg.glossinessFactor)*.6};
    m.extensions=x.KHR_materials_unlit?{KHR_materials_unlit:{}}:undefined;});
}
// Bundled models are fetched the first time a character is used, then kept in the browser:
// the origin private file system where it is allowed, otherwise the Cache API.
// has: the files known to be there, so that a model is only let go when it can come back without a download.
const modelStore={dir:null,kind:'none',has:new Set(),
  async open(){if(this.dir!==null)return this.dir;try{const root=await navigator.storage.getDirectory();this.dir=await root.getDirectoryHandle('models',{create:true});this.kind='opfs';}catch(e){this.dir=false;}return this.dir;},
  async get(key){const d=await this.open();if(d)try{const f=await(await d.getFileHandle(key)).getFile();if(f.size){const t=await f.text();this.has.add(key);return t;}}catch(e){}
    try{const r=await(await caches.open('port-titan-models')).match('/model-cache/'+key);if(r){const t=await r.text();this.has.add(key);return t;}}catch(e){}return null;},
  async put(key,text){const d=await this.open();if(d)try{const w=await(await d.getFileHandle(key,{create:true})).createWritable();await w.write(text);await w.close();this.kind='opfs';this.has.add(key);return true;}catch(e){try{await d.removeEntry(key);}catch(e2){}}
    try{await(await caches.open('port-titan-models')).put('/model-cache/'+key,new Response(text,{headers:{'content-type':'application/json'}}));this.kind='cache';this.has.add(key);return true;}catch(e){}this.kind='none';return false;},
  async drop(key){this.has.delete(key);const d=await this.open();if(d)try{await d.removeEntry(key);}catch(e){}try{await(await caches.open('port-titan-models')).delete('/model-cache/'+key);}catch(e){}}};
// The bundled characters share one set of animations, packs/anims/shared.json, made by tools/animshare.py.
// A model carries only what fits those motions to its own skeleton: for each clip and bone, a turn on either side
// of the shared rotation, or a rotation of its own; plus its bone offsets and hip movement.
// Raise ANIM_REV when shared.json changes, and the revision in each pack.json when the models change.
const ANIM_REV=1;let sharedAnims=null;
function needAnims(){
  return sharedAnims||(sharedAnims=(async()=>{const key='anims-'+ANIM_REV+'-shared.json',open=text=>{const j=JSON.parse(text);if(j.format!=='port-titan-animations')throw new Error();return{bones:j.bones,clips:j.clips,buf:b64bytes(j.bin).buffer};};
    const kept=await modelStore.get(key);if(kept)try{return open(kept);}catch(e){}
    const r=await fetch('packs/anims/shared.json');if(!r.ok)throw new Error('The shared character animations could not be downloaded.');const text=await r.text(),A=open(text);modelStore.put(key,text);return A;})().catch(e=>{sharedAnims=null;throw e;}));
}
async function fitAnims(gltf){
  const D=gltf.userData&&gltf.userData.portTitanAnim;if(!D)return;
  const S=await needAnims(),buf=b64bytes(D.bin).buffer,node=S.bones.map(b=>THREE.PropertyBinding.sanitizeNodeName(b)),STEP=THREE.InterpolateDiscrete,LIN=THREE.InterpolateLinear;
  const quats=(b,at,n)=>{const v=new Float32Array(new Int16Array(b,at,n*4));for(let i=0;i<v.length;i+=4){const l=Math.hypot(v[i],v[i+1],v[i+2],v[i+3])||1;v[i]/=l;v[i+1]/=l;v[i+2]/=l;v[i+3]/=l;}return v;};
  const twice=v=>{const o=new Float32Array(v.length*2);o.set(v);o.set(v,v.length);return o;},pos=new Float32Array(buf,D.pos,node.length*3),scl=new Float32Array(buf,D.scale,node.length*3),q=new THREE.Quaternion(),L=new THREE.Quaternion(),R=new THREE.Quaternion();
  gltf.animations=D.clips.map(c=>{const M=S.clips[c.clip];if(!M)throw new Error('The shared animation '+c.clip+' is missing.');
    const n=M.keys,times=new Float32Array(S.buf,M.times,n).map(t=>t+c.start),ends=new Float32Array([times[0],times[n-1]]),tracks=[],own={};
    for(const[i,prop,k,at]of c.move)own[i+prop]=new Float32Array(buf,at,k*3);
    node.forEach((name,i)=>{
      for(const[prop,rest,path]of[['pos',pos,'.position'],['scale',scl,'.scale']]){const v=own[i+prop]||rest.subarray(i*3,i*3+3);tracks.push(v.length>3?new THREE.VectorKeyframeTrack(name+path,times,v,LIN):new THREE.VectorKeyframeTrack(name+path,ends,twice(v),STEP));}
      const[kind,at]=c.rot[i];
      if(kind===0){tracks.push(new THREE.QuaternionKeyframeTrack(name+'.quaternion',ends,twice(quats(buf,at,1)),STEP));return;}
      let v;if(kind===2)v=quats(buf,at,n);else{v=quats(S.buf,M.rot[i],n);const lr=quats(buf,at,2);L.fromArray(lr,0);R.fromArray(lr,4);for(let k=0;k<v.length;k+=4)q.fromArray(v,k).premultiply(L).multiply(R).normalize().toArray(v,k);}
      tracks.push(new THREE.QuaternionKeyframeTrack(name+'.quaternion',times,v,LIN));});
    return new THREE.AnimationClip(c.name,undefined,tracks);});
  delete gltf.userData.portTitanAnim;
}
// A clip whose movement is worked out the first time it is played. Every person can do some 25 things, and most of them only ever stand, sit or dance.
function laterClip(name,seconds,make){const c=new THREE.AnimationClip(name,seconds,[]);let l=null;Object.defineProperty(c,'tracks',{get:()=>l||(l=make()),set:v=>{l=v;}});return c;}
// An uploaded model with no clip for an action borrows the game's, if its bones carry the usual names (Hips, Spine, LeftArm, ...,
// with or without mixamorig). packs/anims/lend.json, made by tools/animlend.py, turns the shared motions into turns away from a
// rest pose; here each is laid on the new model's own rest pose, after its arms and legs are lined up with the original's.
const LEND={wait:['wait','fold_arms','scratch'],ready_gun:['fire'],ready_swing:['holding a sword at the ready'],walk:['walk','run'],attack_shoot:['fire a gun'],attack_throw:['pitch_baseball'],attack_swing:['swing a two handed sword'],hit:['hit_to_stomach'],down:['fall'],celebrate:['cheer','clap','bow']};
const LEND_CORE=['hips','spine','head','leftarm','leftforearm','lefthand','rightarm','rightforearm','righthand','leftupleg','leftleg','leftfoot','rightupleg','rightleg','rightfoot'];
let lendFile=null;
const needLend=()=>lendFile||(lendFile=fetch('packs/anims/lend.json').then(r=>{if(!r.ok)throw new Error();return r.json();}).then(j=>Object.assign(j,{buf:b64bytes(j.bin).buffer})).catch(()=>{lendFile=null;throw new Error('The game\'s animations could not be downloaded. Check your connection and try again.');}));
async function lendAnims(gltf,acts,pick=LEND){
  const plain=plainBone,sc=gltf.scene,V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
  const mine={},inv=new Map();sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isBone&&!mine[plain(o.name)])mine[plain(o.name)]=o;if(o.isSkinnedMesh)o.skeleton.bones.forEach((b,i)=>{if(!inv.has(b))inv.set(b,o.skeleton.boneInverses[i]);});});
  if(LEND_CORE.some(n=>!mine[n]))return false;
  const[S,D]=await Promise.all([needAnims(),needLend()]),names=S.bones.map(plain),idx=new Map();names.forEach((n,i)=>{if(mine[n])idx.set(mine[n],i);});
  // The rest pose comes from the skin, not from how the bones happen to stand in the file. The skin's own space may lie on its side,
  // so it is turned the way the hips stand, to the nearest right angle.
  const hips=mine.hips,rq=new Map(),rp=new Map(),X=new THREE.Matrix4(),hi=inv.get(hips);
  if(hi){X.copy(hips.matrixWorld).multiply(hi);const p=V(),q=Q(),s=V();X.decompose(p,q,s);const e=new THREE.Matrix4().makeRotationFromQuaternion(q),t=e.clone();t.elements=e.elements.map(Math.round);if(Math.abs(t.determinant()-1)<.01){const h=hips.getWorldPosition(V());q.setFromRotationMatrix(t);X.compose(V(),q,s);const o=V().setFromMatrixPosition(new THREE.Matrix4().multiplyMatrices(X,hi.clone().invert()));X.setPosition(h.sub(o));}}
  const rest=o=>{if(rq.has(o))return;const q=Q(),p=V();if(hi&&inv.has(o))X.clone().multiply(inv.get(o).clone().invert()).decompose(p,q,V());else if(o.parent&&o.parent.isBone){rest(o.parent);q.copy(rq.get(o.parent)).multiply(o.quaternion);o.getWorldPosition(p);}else{o.getWorldQuaternion(q);o.getWorldPosition(p);}rq.set(o,q);rp.set(o,p);};
  const order=[];sc.traverse(o=>{if(o.isBone){rest(o);order.push(o);}});
  // what each bone follows: itself if the game's skeleton has it, else the nearest bone above that it has
  const lead=o=>{while(o&&o.isBone&&!idx.has(o))o=o.parent;return o&&o.isBone?o:null;};
  const poseOf={},lined=k=>{if(poseOf[k])return poseOf[k];const P=new Float32Array(D.buf,D.poses[k],names.length*3),at=n=>V().fromArray(P,names.indexOf(n)*3),A=new Map();
    const turn=(a,b)=>mine[a]&&mine[b]?Q().setFromUnitVectors(rp.get(mine[b]).clone().sub(rp.get(mine[a])).normalize(),at(b).sub(at(a)).normalize()):null;
    for(const s of['left','right']){for(const[a,b]of[['arm','forearm'],['forearm','hand'],['hand','handmiddle1'],['upleg','leg'],['leg','foot']]){const t=turn(s+a,s+b)||(a==='hand'?turn(s+'forearm',s+'hand'):null);if(t)A.set(mine[s+a],t);}
      const h=mine[s+'hand'];h.traverse(o=>{if(o.isBone&&o!==h)A.set(o,A.get(h));});}
    const low=f=>Math.min(...['lefttoebase','righttoebase','leftfoot','rightfoot'].map(f).filter(isFinite));
    const tall=at('hips').y-low(n=>at(n).y),own=rp.get(hips).y-low(n=>mine[n]?rp.get(mine[n]).y:Infinity);
    return poseOf[k]={A,scale:own/tall};};
  const eye=Q(),toHip=hips.parent.matrixWorld.clone().invert();
  for(const act of acts)for(const name of pick[act]){
    const M=S.clips[name],L=D.clips[name];if(!M||!L||gltf.animations.some(a=>a.name===name))continue;const n=M.keys,times=new Float32Array(S.buf,M.times,n).slice(),make=()=>{const{A,scale}=lined(L.pose),N=names.length;
    const qa=(buf,at,c)=>{const v=new Int16Array(buf,at,c*4),out=[];for(let i=0;i<c;i++)out.push(Q().set(v[i*4],v[i*4+1],v[i*4+2],v[i*4+3]).normalize());return out;};
    const a=qa(D.buf,L.a,N),b=qa(D.buf,L.b,N),fixed=new Set(L.fixed),src=names.map((_,i)=>fixed.has(i)||M.rot[i]<0?null:qa(S.buf,M.rot[i],n)),par=S.bones.map((_,i)=>LEND_PAR(names,i));
    const out=new Map();for(const[o]of idx)out.set(o,new Float32Array(n*4));const T=names.map(Q),pw=Q(),w=Q(),prev=Q();
    for(let f=0;f<n;f++){
      for(let i=0;i<N;i++){T[i].copy(par[i]<0?eye:T[par[i]]).multiply(a[i]);if(src[i])T[i].multiply(src[i][f]);T[i].multiply(b[i]);}
      for(const o of order){if(!idx.has(o))continue;const m=lead(o.parent);w.copy(T[idx.get(o)]).multiply(A.get(o)||eye).multiply(rq.get(o));
        if(m)pw.copy(T[idx.get(m)]).multiply(A.get(m)||eye).multiply(rq.get(o.parent));else o.parent.getWorldQuaternion(pw);
        pw.invert().multiply(w).normalize();const v=out.get(o);if(f&&prev.fromArray(v,f*4-4).dot(pw)<0)pw.set(-pw.x,-pw.y,-pw.z,-pw.w);pw.toArray(v,f*4);}}
    const H=new Float32Array(D.buf,L.hip,L.hips*3),pos=new Float32Array(n*3),p=V();for(let f=0;f<n;f++)p.fromArray(H,Math.min(f,L.hips-1)*3).multiplyScalar(scale).add(rp.get(hips)).applyMatrix4(toHip).toArray(pos,f*3);
    const tracks=[new THREE.VectorKeyframeTrack(hips.name+'.position',times,pos)];for(const[o,v]of out)tracks.push(new THREE.QuaternionKeyframeTrack(o.name+'.quaternion',times,v));
    return tracks;};
    gltf.animations.push(laterClip(name,times[n-1],make));}
  return true;
}
// The parent of each bone in the game's own skeleton, by name.
const LEND_UP={spine:'hips',spine1:'spine',spine2:'spine1',neck:'spine2',head:'neck',headtopend:'head',shoulder:'spine2',arm:'shoulder',forearm:'arm',hand:'forearm',upleg:'hips',leg:'upleg',foot:'leg',toebase:'foot',toeend:'toebase'};
function LEND_PAR(names,i){const n=names[i];if(n==='hips')return-1;const s=(n.match(/^(left|right)/)||[''])[0],r=n.slice(s.length),f=r.match(/^(hand[a-z]+)([1-4])$/),up=f?(f[2]==='1'?'hand':f[1]+(f[2]-1)):LEND_UP[r];return names.indexOf(/^(hips|spine\d?|neck|head)$/.test(up)?up:s+up);}
// The player's uploads. The list and each file are records of their own in the packs store, so a list can be shown without reading the files.
const OWN={list:[],files:{},max:60,
  async open(){if(!this.ready)this.ready=DB.get('packs','own-models').then(r=>{if(r&&Array.isArray(r.list))this.list=r.list;});return this.ready;},
  async read(data,name,more){
    await needGLTF();const gltf=await parseModel(data,name),def=Object.assign({custom:true},more);if(!gltf.animations.length)faceFront(gltf);let info=modelInfo(gltf,def),note='';
    const lack=Object.keys(ACTS).filter(k=>!info.clips[k]);
    if(lack.length){const lent=await lendAnims(gltf,lack);if(lent)info=modelInfo(gltf,def);
      note=!lent?(info.skinned?'Its bones are not named the way the game expects, so ':'It has no skeleton, so ')+(lack.length===Object.keys(ACTS).length?'it will stand still.':'some actions will not be animated.'):lack.length===Object.keys(ACTS).length?'It has no animations of its own, so it uses the game\'s.':'The game\'s animations fill in for the ones it does not have.';}
    if(info.skinned)addMuscles(gltf.scene);return Object.assign({gltf,note},info);},
  async load(c){
    try{await this.open();const m=this.list.find(x=>x.id===c.id),r=this.files[c.id]||await DB.get('packs','own-file-'+c.id);if(!r||!r.data)throw new Error('');if(m)c.name=m.name;Object.assign(c,await this.read(r.data,c.name));return true;}
    catch(e){c.missing=true;c.failed=e.message||'The uploaded model is not in this browser. Upload it again to use it here.';return false;}},
  async add(file){
    if(!/\.glb$/i.test(file.name))throw new Error('Pick a file that ends in .glb.');if(file.size>this.max*1048576)throw new Error('That file is over '+this.max+' MB. Try a smaller version of the model.');
    await this.open();const data=await file.arrayBuffer(),name=file.name.replace(/\.glb$/i,'').replace(/[_\s]+/g,' ').trim().slice(0,30)||'My model',got=await this.read(data,file.name);
    const id=PTF.ownId(new Uint8Array(data));
    PACKS.own.chars[id]=Object.assign({id,name,lazy:true,own:true,show:[],tint:{}},got);
    this.list=this.list.filter(x=>x.id!==id).concat({id,name});this.files[id]={data};
    const kept=await DB.keep('packs',{id:'own-file-'+id,data})&&await DB.keep('packs',{id:'own-models',list:this.list});if(kept)delete this.files[id];return{id,kept};},
  async rename(id,name){this.list=this.list.map(x=>x.id===id?{id,name}:x);const c=PACKS.own.chars[id];if(c)c.name=name;return DB.keep('packs',{id:'own-models',list:this.list});},
  // For a saved game's zip. A model that this browser no longer lists still has a file if it is used.
  async give(id){await this.open();const r=this.files[id]||await DB.get('packs','own-file-'+id),m=this.list.find(x=>x.id===id);return r&&r.data?{name:m?m.name:'My model',data:r.data}:null;},
  async drop(id){this.list=this.list.filter(x=>x.id!==id);delete this.files[id];const c=PACKS.own.chars[id];if(c){c.missing=true;c.gltf=null;c.failed='';}await DB.del('packs','own-file-'+id);await DB.keep('packs',{id:'own-models',list:this.list});}
};
// Some tools, Tripo among them, export a character facing sideways. The arms show which way it looks, and it is turned to face forward.
// Only for a model without animations: one that brings its own was already seen moving the right way round.
function faceFront(gltf){
  const sc=gltf.scene,arm={};sc.updateMatrixWorld(true);sc.traverse(o=>{const m=o.isBone&&/(left|right)_?arm$/i.exec(o.name);if(m)arm[m[1].toLowerCase()]=o.getWorldPosition(new THREE.Vector3());});if(!arm.left||!arm.right)return;
  const v=arm.left.sub(arm.right);if(Math.hypot(v.x,v.z)<Math.abs(v.y)*2)return;const a=Math.atan2(-v.z,v.x),q=Math.round(a/(Math.PI/2));if(!q||Math.abs(a-q*Math.PI/2)>.5)return;
  const g=new THREE.Group();g.rotation.y=-q*Math.PI/2;g.add(...sc.children.slice());sc.add(g);
}
const charLoads={};
/* A person far away is drawn with fewer triangles: the ones listed in the model's .far.json file, made by tools/far.mjs. They use the points of the full
   shape, so nothing else about the figure changes. A model without a list is light enough, or is not one of the game's own. */
const FAR={at:12,back:11,rest:24,fight:.37},THIN=new WeakMap(),FULL=new WeakMap();
async function farShapes(c,scene){
  let corners=0;const meshes=[];scene.traverse(o=>{if(o.isMesh&&o.geometry.index){meshes.push(o.geometry);corners+=o.geometry.index.count;}});if(corners<=45000)return;
  try{const r=await fetch(c.url.replace('.gltf.json','.far.json'));if(!r.ok)return;
    for(const f of await r.json()){const g=meshes.find(g=>g.index.count===f.corners&&g.attributes.position.count===f.points),b=g&&b64bytes(','+f.list);if(g)g.userData.far=new THREE.BufferAttribute(new(f.wide?Uint32Array:Uint16Array)(b.buffer),1);}}catch(e){}
}
function thinOf(g){
  let t=THIN.get(g);if(!t){t=new THREE.BufferGeometry();t.attributes=g.attributes;t.setIndex(g.userData.far);t.boundingBox=g.boundingBox;t.boundingSphere=g.boundingSphere;THIN.set(g,t);g.addEventListener('dispose',()=>t.dispose());}
  // a hologram is drawn once for each group (seeThrough), and nothing of it is drawn without them
  if(t.groups.length!==g.groups.length)t.groups=g.groups.map(x=>({start:0,count:t.index.count,materialIndex:x.materialIndex}));
  return t;
}
// Draws a figure with its light shape, or with its full one again.
function setFar(root,far){root.traverse(o=>{if(!o.isSkinnedMesh)return;if(far){if(o.geometry.userData.far){FULL.set(o,o.geometry);o.geometry=thinOf(o.geometry);}}else if(FULL.has(o)){o.geometry=FULL.get(o);FULL.delete(o);}});}
/* Which parts of the model take the colors of an outfit, worked out by tools/dyes.mjs and squeezed. PT_OUTFIT finds out by itself where this file is missing, does not
   fit, or this browser cannot open it. Answers with a function that hands it to the model, since both load at the same time. */
async function dyeAnswers(c){
  try{const r=await fetch(c.url.replace('.gltf.json','.dye.json'));if(!r.ok)return null;const list=await r.json();
    for(const a of list)for(const k in a.ways)a.ways[k].zone=new Uint8Array(await new Response(new Blob([b64bytes(','+a.ways[k].zone)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    return scene=>{let i=0;scene.traverse(o=>{if(o.isSkinnedMesh&&list[i])PT_OUTFIT.lay(o.geometry,list[i]);if(o.isSkinnedMesh)i++;});};}catch(e){return null;}
}
// Lets the game draw a frame between the parts of a long job.
const breathe=()=>new Promise(r=>setTimeout(r));
function needChar(h,retry){
  ensurePack(h);const P=rigged(h)&&PACKS[h.pack],c=P&&P.chars[h.char];if(c)c.used=placeNo;if(!c||!c.lazy||c.gltf)return null;if(c.failed&&!retry)return null;const key=P.id+'/'+c.id;
  if(c.own)return(charLoads[key]||(charLoads[key]=(c.tale?loadTale(c):OWN.load(c)).finally(()=>{delete charLoads[key];}))).then(ok=>ok||needChar(h,retry)||true);
  return charLoads[key]||(charLoads[key]=(async()=>{try{c.failed='';const arms=loadArms();await needGLTF();const dyes=P.id==='foes'?null:dyeAnswers(c);let text=await modelStore.get(c.key),g=null;c.from=text?'stored':'download';
    if(text)try{g=await parseModel(text,c.file);}catch(e){g=null;}
    if(!g){c.from='download';const r=await fetch(c.url);if(!r.ok)throw new Error('The model for '+c.name+' could not be downloaded.');text=await r.text();g=await parseModel(text,c.file);modelStore.put(c.key,text);for(let r=c.rev-1;r>0;r--)modelStore.drop(P.id+'-'+r+'-'+c.file);}
    // a bundled model made without animations borrows the ones its pack.json lists under anims
    await breathe();if(!g.animations.length&&c.def.anims)await lendAnims(g,Object.keys(c.def.anims),c.def.anims);
    // one whose only way to wait is a warm-up learns to stand still too, for a story
    if(c.def.anims&&[].concat(c.def.anims.wait||[]).every(n=>FIDGET.test(n))){await breathe();await lendAnims(g,['wait'],{wait:['fold_arms']}).catch(()=>{});}
    await breathe();await arms;const lay=await Promise.race([dyes,new Promise(r=>setTimeout(r,3000))]);if(lay)lay(g.scene);Object.assign(c,{gltf:g},modelInfo(g,c.def));farShapes(c,g.scene);AHEAD.look(g.scene);return true;}catch(e){c.failed=String(e&&e.message||e);return false;}finally{delete charLoads[key];}})());
}
const FIDGET=/stretch|warm|scratch/i;
const ACTS={wait:['fold_arms','stretch','wait','warmup','warm_up','scratch'],ready_gun:['fire'],ready_swing:['ready_swing','holding_a_sword_at_the_ready'],walk:['walk','run'],attack_shoot:['attack_shoot','fire_a_gun'],attack_throw:['pitch_baseball'],attack_swing:['attack_swing','swing_a_two_handed_sword'],hit:['hit_to_stomach'],down:['fall'],celebrate:['cheer','bow','clap','dance_04','dance_06']};
const ACT_OLD={wait:['idle','stand'],ready_gun:['ready'],attack_shoot:['attack_shoot_far','attack'],attack_throw:['attach_throw'],hit:['hurt']};
const ANIM={wait:/wait|idle|stand|breath|fold|stretch|warm/i,ready_gun:/aim|rais|ready(?!.?swing)/i,walk:/walk|run|jog/i,attack_shoot:/shoot|fir(e|ing)/i,attack_throw:/throw|toss|grenade|lob|pitch/i,attack_swing:/swing|slash|sword|sab(er|re)|melee|punch|strike|stab/i,hit:/hit|hurt|damage|react|impact/i,down:/down|fall|die|death|dying|knock/i,celebrate:/cheer|bow|clap|danc|celebrat|victory/i};
const ANIM_FALL={ready_medkit:['ready_medkit','wait'],use_medkit:['use_medkit','attack_throw','attack_shoot'],wait:['wait','ready_gun','ready_swing'],ready_fists:['ready_fists','ready_swing','ready_gun','wait'],ready_rifle:['ready_rifle','ready_gun','wait'],attack_rifle:['attack_rifle','attack_shoot'],attack_burst:['attack_burst','attack_rifle','attack_shoot'],attack_pump:['attack_pump','attack_rifle','attack_shoot'],ready_pistols:['ready_pistols','ready_gun','wait'],attack_pistols:['attack_pistols','attack_shoot'],ready_knives:['ready_knives','ready_swing','ready_gun','wait'],attack_knives:['attack_knives','attack_swing'],attack_slash:['attack_slash','attack_swing'],attack_punch:['attack_punch','attack_swing'],attack_kick:['attack_kick','attack_punch','attack_swing'],ready_gun:['ready_gun','wait'],ready_swing:['ready_swing','ready_gun','wait'],celebrate:['celebrate','wait'],walk:['walk'],attack_shoot:['attack_shoot'],attack_throw:['attack_throw','attack_swing','attack_shoot'],attack_swing:['attack_swing'],hit:['hit'],down:['down']};
const STANCE={ready_medkit:1,ready_fists:1,ready_rifle:1,ready_pistols:1,ready_knives:1,wait:1,ready_gun:1,ready_swing:1,celebrate:1};
const actName=n=>{n=String(n);return n==='ready'?'ready_gun':n==='stand'?'wait':n==='hurt'?'hit':n==='attach_throw'?'attack_throw':n.slice(0,12)==='attack_shoot'||n==='attack'?'attack_shoot':n;};
// Where the skin of a model really stands: its raw mesh can be another size, or lie on its side, until the bones place it.
function skinBox(sc){
  const box=new THREE.Box3(),v=new THREE.Vector3();sc.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const P=o.geometry.attributes.position,step=Math.max(1,Math.floor(P.count/4000));
    for(let i=0;i<P.count;i+=step){if(o.isSkinnedMesh)o.boneTransform(i,v);else v.fromBufferAttribute(P,i);box.expandByPoint(v.applyMatrix4(o.matrixWorld));}});return box;
}
// The gun and saber stances, the saber strike and the shot are built here for each skeleton, in place of the recorded clips of the same
// purpose: those left one hand off the saber, swung it past the target, held a hand before the muzzle and aimed the pistol beside the target. FIGHT holds the poses as
// keys in time. Turns are in degrees; yaw to the character's left and a lean forward are positive. Hips and feet are measured in
// hip heights, grip (between the shoulders to the weapon's handle) in arm lengths. x is to the left, y up, z ahead.
//   hips [x, drop, z], yaw [pelvis, chest], lean, head [yaw, pitch], grip [x, y, z], aim [up, left] the way the blade or barrel points,
//   lf and rf the feet [x, lift, z, yaw, heel raised], out how far the elbows stand out (0 down, 1 sideways).
// hit is when the blow or the shot lands; the battle waits for it.
const FIGHT_CLIPS=/^(ready_gun|fire|ready_swing|attack_swing|attack_shoot|holding a sword at the ready|swing a two handed sword|fire a gun)(\.\d+)?$/i;
const GUARD={hips:[0,.05,0],yaw:[-28,-20],lean:7,head:[0,0],grip:[-.02,-.52,.62],aim:[52,3],lf:[.15,0,.24,8,0],rf:[-.16,0,-.24,-48,8],out:.35};
const AIMING={hips:[0,.045,.02],yaw:[-14,-6],lean:4,head:[0,0],grip:[-.05,.06,1.02],aim:[0,0],lf:[.15,0,.19,6,0],rf:[-.17,0,-.18,-32,4],out:.3};
const LOW=Object.assign({},AIMING,{hips:[0,.035,.01],yaw:[-18,-12],lean:3,head:[0,1],grip:[-.05,-.26,.86],aim:[-13,2],rf:[-.16,0,-.17,-36,2],out:.32});
// STAND is how men, mechs and models of no set gender wait where their files name the clip called wait: that one rests on one hip, so only
// women use it. Here grip is each hand from its own shoulder: out to the side, up, ahead.
const HIP_WAIT=c=>/^wait(\.\d+)?$/i.test(c.name)&&Math.abs(c.duration-6)<.1;
const STAND={hips:[0,.02,0],yaw:[0,0],lean:2,head:[0,0],grip:[.24,-.86,.16],aim:[0,0],lf:[.13,0,.03,12,0],rf:[-.13,0,-.03,-12,0],out:.5};
const FIGHT={
  stand:{len:4,loop:true,keys:[[0,STAND],[1.9,{hips:[0,.026,0],lean:3.5,head:[0,1],grip:[.255,-.85,.18]}],[4,STAND]]},
  ready_gun:{len:2.6,loop:true,keys:[[0,LOW],[1.3,{hips:[0,.044,.014],lean:4,grip:[-.05,-.285,.865],aim:[-15,1],out:.36}],[2.6,LOW]]},
  ready_swing:{len:2.4,loop:true,keys:[[0,GUARD],[1.2,{hips:[0,.062,.008],lean:8,grip:[-.02,-.545,.63],aim:[49,5],out:.4}],[2.4,GUARD]]},
  attack_swing:{len:1.05,hit:.32,keys:[[0,GUARD],
    [.17,{hips:[-.02,.03,-.05],yaw:[-34,-46],lean:-3,head:[4,2],grip:[-.2,.42,.3],aim:[128,-14],lf:[.15,.05,.27,8,0],rf:[-.16,0,-.24,-48,4],out:.75}],
    [.32,{hips:[0,.09,.16],yaw:[2,8],lean:13,head:[0,4],grip:[0,-.06,.9],aim:[14,2],lf:[.15,0,.56,5,0],rf:[-.16,0,-.24,-40,22],out:.4}],
    [.43,{hips:[.01,.13,.2],yaw:[14,26],lean:21,head:[-2,4],grip:[.16,-.6,.68],aim:[-24,20],lf:[.15,0,.58,5,0],rf:[-.16,0,-.24,-34,34],out:.3}],
    [.62,{hips:[.01,.135,.2],yaw:[15,28],lean:22,head:[-2,3],grip:[.18,-.66,.62],aim:[-30,25],lf:[.15,0,.58,5,0],rf:[-.16,0,-.24,-34,34],out:.3}],
    [.84,{hips:[0,.07,.08],yaw:[-12,-2],lean:12,head:[0,2],grip:[.05,-.56,.64],aim:[18,10],lf:[.15,.05,.4,6,0],rf:[-.16,0,-.24,-44,14],out:.32}],
    [1.05,GUARD]]},
  attack_shoot:{len:1.15,hit:.17,keys:[[0,AIMING],[.17,AIMING],
    [.215,{hips:[0,.05,-.012],yaw:[-15,-10],lean:-1,head:[0,-2],grip:[-.055,.14,.93],aim:[15,-1],out:.42}],
    [.3,{hips:[0,.05,-.008],yaw:[-15,-8],lean:1,head:[0,-1],grip:[-.05,.09,.98],aim:[7,0],out:.36}],
    [.5,AIMING],[1.15,AIMING]]}};
// Bare hands: the stance, a jab and cross, and a roundhouse kick that spins all the way round. They are built for every skeleton that can take
// them. lh and rh are the fists [x, y, z, roll] from between the shoulders, in arm lengths; roll 0 turns the palm inward, 1 down. tilt leans the
// body to its left. orbit [angle, radius, lift] puts the right foot on a circle round the character, 0 degrees ahead and growing to the left, and
// air (0 to 1) is how far that leg is swung up: the foot then follows the shin. With follow, the fists turn with the chest.
const FISTS={ready_fists:1,attack_punch:1,attack_kick:1};
const BOXER={hips:[0,.06,0],yaw:[-30,-24],lean:6,head:[0,4],grip:[0,0,0],aim:[0,0],lf:[.14,0,.22,-6,0],rf:[-.15,0,-.22,-45,12],out:.05,lh:[.17,.2,.6,.2],rh:[-.2,.16,.4,.15],tilt:0,orbit:[0,0,0],air:0};
const KICKER=Object.assign({},BOXER,{lh:[.3,.16,.5,.2],rh:[-.1,.16,.44,.15],orbit:[-145.7,.266,0]});
Object.assign(FIGHT,{
  ready_fists:{len:1.5,loop:true,keys:[[0,BOXER],[.75,{hips:[.012,.085,.012],lean:8,lh:[.18,.17,.62,.2],rh:[-.19,.14,.42,.15],rf:[-.15,0,-.22,-45,16]}],[1.5,BOXER]]},
  attack_punch:{len:1.1,hit:.44,keys:[[0,BOXER],
    [.15,{hips:[0,.07,.07],yaw:[-36,-44],lean:8,lf:[.14,0,.3,-4,0],lh:[.02,.14,1.62,1],rh:[-.2,.2,.36,.15]}],
    [.27,{hips:[0,.075,.08],yaw:[-34,-40],lean:7,lf:[.14,0,.34,-4,0],lh:[.18,.18,.55,.3],rh:[-.26,.12,.26,.2]}],
    [.44,{hips:[0,.1,.17],yaw:[14,36],lean:14,lf:[.14,0,.42,-2,0],rf:[-.15,0,-.22,-12,40],lh:[.2,.2,.36,.2],rh:[.02,.13,1.66,1],out:.15}],
    [.55,{hips:[0,.105,.18],yaw:[16,40],lean:15,lf:[.14,0,.42,-2,0],rf:[-.15,0,-.22,-10,42],lh:[.2,.2,.36,.2],rh:[.04,.12,1.66,1],out:.15}],
    [.8,{hips:[0,.08,.08],yaw:[-18,-10],lean:8,lf:[.14,.03,.3,-5,0],rf:[-.15,0,-.22,-36,20],lh:[.18,.2,.54,.2],rh:[-.18,.15,.46,.2]}],
    [1.1,BOXER]]},
  attack_kick:{len:1.3,hit:.46,follow:true,keys:[[0,KICKER],
    [.17,{hips:[.07,.09,.08],yaw:[0,-14],lean:8,lf:[.12,0,.12,35,8],rf:[0,0,0,-10,0],orbit:[-128,.36,.2],air:.3,tilt:3}],
    [.33,{hips:[.09,.02,.08],yaw:[58,34],lean:3,head:[8,2],lf:[.1,0,.1,80,14],rf:[0,0,0,50,0],orbit:[-68,.62,.9],air:.95,tilt:20,lh:[.3,.12,.5,.2],rh:[-.3,-.05,.4,.4]}],
    [.46,{hips:[.08,0,.08],yaw:[96,74],lean:-2,head:[22,0],lf:[.1,0,.1,115,20],rf:[0,0,0,90,0],orbit:[0,1.1,1.3],air:1,tilt:36,lh:[.26,.14,.44,.2],rh:[-.5,-.45,.1,.5]}],
    [.57,{hips:[.06,0,.06],yaw:[146,128],lean:0,head:[80,0],lf:[.1,0,.1,160,20],rf:[0,0,0,140,0],orbit:[58,1.02,1.14],air:1,tilt:28,lh:[.28,.14,.44,.2],rh:[-.44,-.3,.2,.4]}],
    [.76,{hips:[.03,.04,.02],yaw:[232,220],lean:6,head:[225,2],lf:[.12,0,.14,250,16],rf:[0,0,0,225,0],orbit:[132,.62,.42],air:.6,tilt:8,lh:[.3,.14,.5,.2],rh:[-.2,.1,.4,.2]}],
    [.96,{hips:[0,.09,0],yaw:[308,310],lean:9,head:[338,4],lf:[.14,0,.2,338,4],rf:[0,0,0,300,8],orbit:[196,.34,.05],air:.12,tilt:0}],
    [1.3,Object.assign({},KICKER,{yaw:[330,336],head:[360,4],lf:[.14,0,.22,354,0],rf:[-.15,0,-.22,315,12],orbit:[214.3,.266,0]})]]}});
// The medkit: carried by its handle in front of the body with both hands, and held out to whoever needs it.
const MEDIC={ready_medkit:1,use_medkit:1},CARRY={hips:[0,.03,0],yaw:[-6,-4],lean:3,head:[0,3],grip:[-.04,-.66,.5],aim:[-84,0],lf:[.14,0,.1,8,0],rf:[-.15,0,-.08,-20,0],out:.4};
Object.assign(FIGHT,{
  ready_medkit:{len:2.6,loop:true,keys:[[0,CARRY],[1.3,{hips:[0,.04,.004],lean:4,grip:[-.04,-.675,.51]}],[2.6,CARRY]]},
  use_medkit:{len:1.2,hit:.4,keys:[[0,CARRY],[.16,{hips:[0,.05,-.03],lean:1,grip:[-.04,-.56,.44],lf:[.14,.04,.2,8,0]}],
    [.4,{hips:[0,.13,.16],lean:17,head:[0,8],grip:[-.02,-.36,.9],aim:[-62,0],lf:[.14,0,.46,6,0],rf:[-.15,0,-.12,-24,26]}],
    [.75,{hips:[0,.135,.165],lean:18,head:[0,8],grip:[-.02,-.38,.9],aim:[-64,0],lf:[.14,0,.46,6,0],rf:[-.15,0,-.12,-24,26]}],
    [1,{hips:[0,.06,.05],lean:7,lf:[.14,.04,.24,8,0]}],[1.2,CARRY]]}});
// The longsword's own strike: a wide level cut from right to left. It is held like the saber.
// Weapons in both hands: lh and rh are the hands [x, y, z] from between the shoulders, in arm lengths, then the way that hand's blade or barrel
// points [up, left] in degrees. hits is when each shot or cut lands, the right hand's first.
const PAIRS={ready_pistols:'gun',attack_pistols:'gun',ready_knives:'blade',attack_knives:'blade'};
const TWIN={hips:[0,.05,.01],yaw:[-6,-4],lean:4,head:[0,0],grip:[0,0,0],aim:[0,0],lf:[.16,0,.14,10,0],rf:[-.17,0,-.14,-26,3],out:.45,lh:[.2,-.3,.72,-12,-4],rh:[-.2,-.3,.7,-12,4]};
const LEVEL=Object.assign({},TWIN,{yaw:[-2,0],lean:5,lh:[.15,.05,.97,0,-3],rh:[-.15,.05,.97,0,3],out:.35});
const KNIFE={hips:[0,.1,.02],yaw:[-22,-16],lean:14,head:[0,0],grip:[0,0,0],aim:[0,0],lf:[.16,0,.26,2,0],rf:[-.17,0,-.24,-44,14],out:.4,lh:[.24,-.4,.62,44,-12],rh:[-.3,-.5,.5,38,12]};
// Long guns: the stock at the right shoulder, the left hand under the barrel, LONG.fore ahead of the grip and LONG.up above it, in metres.
// fore in a pose slides that hand along the barrel, to pump a shotgun.
const LONG={fore:.32,up:.053,clips:{ready_rifle:1,attack_rifle:1,attack_burst:1,attack_pump:1}};
const SIGHT=Object.assign({},AIMING,{yaw:[-34,-26],lean:6,head:[-4,2],grip:[-.2,-.04,.62],aim:[0,2],rf:[-.17,0,-.2,-46,5],out:.45});
const PORT=Object.assign({},SIGHT,{hips:[0,.035,.01],yaw:[-30,-24],lean:4,head:[0,1],grip:[-.2,-.42,.5],aim:[-20,14],out:.3});
Object.assign(FIGHT,{
  ready_rifle:{len:2.6,loop:true,keys:[[0,PORT],[1.3,{hips:[0,.044,.014],lean:5,grip:[-.2,-.44,.505],aim:[-22,15]}],[2.6,PORT]]},
  attack_rifle:{len:1.15,hit:.17,keys:[[0,SIGHT],[.17,SIGHT],
    [.215,{hips:[0,.05,-.01],yaw:[-37,-32],lean:1,head:[-4,0],grip:[-.21,0,.54],aim:[7,1]}],
    [.32,{hips:[0,.05,-.005],yaw:[-36,-29],lean:3,head:[-4,1],grip:[-.2,-.02,.58],aim:[3,2]}],
    [.5,SIGHT],[1.15,SIGHT]]},
  attack_burst:{len:1.25,hit:.17,hits:[.17,.29,.41],keys:[[0,SIGHT],[.17,SIGHT],
    [.2,{hips:[0,.052,-.006],yaw:[-36,-29],lean:3,grip:[-.2,-.02,.57],aim:[4,1]}],[.29,{lean:5,grip:[-.2,-.035,.6],aim:[1.5,3]}],
    [.32,{hips:[0,.054,-.01],yaw:[-36,-30],lean:2,grip:[-.205,-.01,.555],aim:[6,3]}],[.41,{lean:4,grip:[-.2,-.03,.59],aim:[2.5,1]}],
    [.445,{hips:[0,.056,-.014],yaw:[-37,-31],lean:1,grip:[-.21,0,.54],aim:[8,1]}],
    [.7,SIGHT],[1.25,SIGHT]]},
  attack_pump:{len:1.5,hit:.17,keys:[[0,Object.assign({fore:.03},SIGHT)],[.17,{}],
    [.23,{hips:[0,.05,-.04],yaw:[-40,-38],lean:-3,head:[-4,-1],grip:[-.22,.04,.47],aim:[17,0]}],
    [.4,{hips:[0,.055,-.02],yaw:[-37,-32],lean:2,head:[-4,1],grip:[-.2,-.05,.54],aim:[8,3]}],
    [.55,{hips:[0,.05,0],lean:4,grip:[-.2,-.13,.55],aim:[10,6]}],
    [.7,{hips:[0,.052,0],yaw:[-35,-29],lean:4,grip:[-.2,-.13,.53],aim:[13,8],fore:-.08}],
    [.86,{hips:[0,.05,0],lean:5,grip:[-.2,-.11,.57],aim:[8,5],fore:.04}],
    [1.1,{}],[1.5,{}]]},
  ready_pistols:{len:2.6,loop:true,keys:[[0,TWIN],[1.3,{hips:[0,.062,.012],lean:5,lh:[.21,-.32,.72,-14,-5],rh:[-.21,-.32,.7,-14,5],out:.5}],[2.6,TWIN]]},
  attack_pistols:{len:1.3,hit:.2,hits:[.2,.5],keys:[[0,LEVEL],[.2,LEVEL],
    [.25,{yaw:[-6,-9],lean:2,head:[0,-1],lh:[.15,.05,.97,0,-3],rh:[-.17,.15,.84,20,4]}],
    [.36,{yaw:[-3,-3],lh:[.15,.05,.98,0,-3],rh:[-.15,.08,.94,6,3]}],
    [.5,LEVEL],
    [.55,{yaw:[2,9],lean:2,head:[0,-1],lh:[.17,.15,.84,20,-4],rh:[-.15,.05,.97,0,3]}],
    [.68,{yaw:[-1,3],lh:[.15,.08,.94,6,-3]}],
    [.85,LEVEL],[1.3,LEVEL]]},
  ready_knives:{len:1.6,loop:true,keys:[[0,KNIFE],[.8,{hips:[.012,.125,.02],lean:16,lh:[.25,-.37,.64,48,-15],rh:[-.31,-.47,.52,42,15]}],[1.6,KNIFE]]},
  attack_knives:{len:1.2,hit:.3,hits:[.3,.58],keys:[[0,KNIFE],
    [.15,{hips:[-.01,.08,0],yaw:[-34,-44],lean:7,lf:[.16,.04,.32,2,0],lh:[.2,-.02,.55,50,-30],rh:[-.52,.24,.3,70,-25],out:.7}],
    [.3,{hips:[0,.12,.15],yaw:[4,14],lean:16,lf:[.16,0,.5,2,0],rf:[-.17,0,-.24,-34,28],lh:[.3,-.1,.4,55,-10],rh:[-.02,.02,.9,8,20],out:.5}],
    [.41,{hips:[.01,.14,.18],yaw:[16,34],lean:19,lf:[.16,0,.52,2,0],rf:[-.17,0,-.24,-28,34],lh:[.52,.2,.3,65,30],rh:[.24,-.3,.6,-18,64],out:.6}],
    [.58,{hips:[0,.13,.2],yaw:[-4,-14],lean:18,lf:[.16,0,.52,2,0],rf:[-.17,0,-.24,-32,34],lh:[.02,.02,.92,8,-20],rh:[-.2,-.34,.5,10,20],out:.5}],
    [.7,{hips:[-.01,.14,.19],yaw:[-18,-34],lean:19,lf:[.16,0,.52,2,0],rf:[-.17,0,-.24,-38,32],lh:[-.22,-.3,.62,-18,-62],rh:[-.36,-.2,.36,40,20],out:.5}],
    [.95,{hips:[0,.11,.08],yaw:[-22,-20],lean:15,lf:[.16,.04,.36,2,0]}],
    [1.2,KNIFE]]},
  attack_slash:{len:1.15,hit:.34,keys:[[0,GUARD],
    [.18,{hips:[-.02,.06,-.04],yaw:[-42,-66],lean:4,head:[2,1],grip:[-.42,-.02,.32],aim:[30,-105],lf:[.15,.04,.26,8,0],rf:[-.16,0,-.24,-52,4],out:.7}],
    [.34,{hips:[0,.1,.14],yaw:[2,8],lean:11,head:[0,3],grip:[-.02,-.12,.88],aim:[2,-4],lf:[.15,0,.54,8,0],rf:[-.16,0,-.24,-38,24],out:.55}],
    [.46,{hips:[.02,.12,.18],yaw:[22,46],lean:13,head:[0,3],grip:[.34,-.14,.6],aim:[-4,88],lf:[.15,0,.56,10,0],rf:[-.16,0,-.24,-28,36],out:.6}],
    [.62,{hips:[.02,.12,.18],yaw:[25,52],lean:12,head:[0,2],grip:[.38,-.12,.5],aim:[6,104],lf:[.15,0,.56,10,0],rf:[-.16,0,-.24,-28,36],out:.6}],
    [.88,{hips:[0,.07,.08],yaw:[-10,2],lean:9,head:[0,1],grip:[.08,-.42,.64],aim:[40,22],lf:[.15,.05,.4,8,0],rf:[-.16,0,-.24,-44,14],out:.4}],
    [1.15,GUARD]]}});
// A wrist only bends so far: turns the hand hq, whose fingers point along f, toward the forearm fore until they are no more than max radians apart.
function bendBack(hq,f,fore,max){const off=f.angleTo(fore);if(off>max)hq.premultiply(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(f,fore),1-max/off));}
// Where a handle runs through a closed fist, [along the hand from the wrist, out of the palm], for a hand of length k and a handle r thick (radius).
// It touches both the palm and the first bones of the bent fingers, half a finger's thickness (.13 of the hand) from each.
const HANDLE=.016,fistful=(k,r)=>{const R=r+k*.13;return[k-R/Math.tan((180-GRIP.handle.other[0])*Math.PI/360),R];};
// A knife stands straighter in the fist than a saber, so that it comes out past the thumb and not over the knuckles. The blade follows the forearm: the wrist bends no more than bend and rolls no more than roll, in degrees,
// from a handshake with a bent elbow, whatever the pose asks for.
const KNIFE_RAKE=.3,WRIST={bend:14,roll:80};
const SABER_RAKE=.4; // how far the blade leans from the line of the thumb toward the fingers
// The palm of a rigged hand in its own axes: along the fingers, across to the index side, and out of the palm; reach is wrist to knuckles.
function palmOf(hand,side,at){
  const k=f=>at(findBone(hand,new RegExp(side+'.?hand.?'+f+'.?1$','i'))),F=['index','middle','ring','pinky'].map(k);if(!F[0]||!F[1]||!F[3])return null;
  const mid=new THREE.Vector3(),n=F.filter(Boolean).length;F.forEach(p=>p&&mid.add(p));mid.divideScalar(n);
  const reach=mid.length(),fd=mid.normalize(),ac=F[0].clone().sub(F[3]),wide=ac.length();ac.addScaledVector(fd,-ac.dot(fd)).normalize();
  return{fd,ac,pn:side==='right'?new THREE.Vector3().crossVectors(ac,fd):new THREE.Vector3().crossVectors(fd,ac),reach,wide};
}
// Builds the FIGHT clips on a model's own skeleton, each when it is first used, and puts them in place of the recorded ones. Models whose bones have other names, that
// stand in another pose in the file than in their skin, or that bring attacks under other names, keep what they have.
function fightClips(sc,clips,female){
  const todo=Object.keys(FIGHT).filter(k=>FISTS[k]||MEDIC[k]||PAIRS[k]||LONG.clips[k]||k==='attack_slash'||clips[k]&&clips[k].every(c=>FIGHT_CLIPS.test(c.name)));if(!female&&clips.wait&&clips.wait.some(HIP_WAIT))todo.unshift('stand');if(!todo.length)return;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),{B,R,P,bones,skins,moved}=restOf(sc);
  if(!skins.length||LEND_CORE.concat('neck').some(n=>!B[n])||moved(LEND_CORE))return;
  const palm={};for(const s of['left','right']){const h=B[s+'hand'],iq=R.get(h).clone().invert();palm[s]=palmOf(h,s,b=>b?P.get(b).clone().sub(P.get(h)).applyQuaternion(iq):null);}
  if(!palm.left||!palm.right)todo.splice(todo[0]==='stand'?1:0);
  const rad=Math.PI/180,UP=V(0,1,0),X=V(1,0,0),Z=V(0,0,1),len=(a,b)=>P.get(B[a]).distanceTo(P.get(B[b])),hipY=P.get(B.hips).y,arm=len('rightarm','rightforearm')+len('rightforearm','righthand'),mid=(P.get(B.leftupleg).x+P.get(B.rightupleg).x)/2,midZ=P.get(B.hips).z;
  const spine=['spine','spine1','spine2'].map(n=>B[n]).filter(Boolean);
  const frame=(a,b)=>{const z=V().crossVectors(a,b).normalize(),y=V().crossVectors(z,a).normalize();return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,y,z));};
  // the turn that takes direction a, with b as near as it gets, to c and d
  const turn=(a,b,c,d)=>frame(c,d).multiply(frame(a,b).invert());
  const euler=(yaw,lean,tilt)=>{const q=Q().setFromAxisAngle(UP,yaw*rad);if(tilt)q.multiply(Q().setFromAxisAngle(Z,-tilt*rad));return q.multiply(Q().setFromAxisAngle(X,lean*rad));};
  // a key as one row of numbers, and back
  const five=a=>[0,1,2,3,4].map(i=>a&&a[i]||0),flat=k=>[].concat(k.hips,k.yaw,k.lean,k.head,k.grip,k.aim,k.lf,k.rf,k.out,five(k.lh),five(k.rh),k.tilt||0,k.orbit||[0,0,0],k.air||0),shape=v=>({hips:v.slice(0,3),yaw:v.slice(3,5),lean:v[5],head:v.slice(6,8),grip:v.slice(8,11),aim:v.slice(11,13),lf:v.slice(13,18),rf:v.slice(18,23),out:v[23],lh:v.slice(24,29),rh:v.slice(29,34),tilt:v[34],orbit:v.slice(35,38),air:v[38]});
  const sampler=(F,base)=>{const at=curve(F.keys.map(k=>k[0]),F.keys.map(k=>flat(Object.assign({},base,k[1]))));return t=>shape(at(t));};
  const solve=(k,gun,free,fist,follow,pair,long)=>{
    const W=new Map(),pos=new Map(),set=(o,q)=>{W.set(o,q);return q;};
    // where a bone sits once the bones above it are placed
    const put=o=>{const p=o.parent,wq=W.get(p)||R.get(p);const at=P.get(o).clone().sub(P.get(p)).applyQuaternion(wq.clone().multiply(R.get(p).clone().invert())).add(pos.get(p)||P.get(p));pos.set(o,at);return at;};
    const by=(o,q)=>set(o,q.clone().multiply(R.get(o)));
    pos.set(B.hips,V(mid+k.hips[0]*hipY,hipY*(1-k.hips[1]),midZ+k.hips[2]*hipY));by(B.hips,euler(k.yaw[0],k.lean*.35,k.tilt*.7));
    spine.forEach((b,i)=>{const t=(i+1)/spine.length;put(b);by(b,euler(k.yaw[0]+(k.yaw[1]-k.yaw[0])*t,k.lean*(.35+.65*t),k.tilt));});
    put(B.neck);by(B.neck,euler((k.yaw[1]+k.head[0])/2,(k.lean+k.head[1])/2,k.tilt*.6));put(B.head);by(B.head,euler(k.head[0],k.head[1],k.tilt*.3));
    // two bones to a point: pole is the way the knee or elbow stands out, bend the way the joint folds in the rest pose
    const limb=(a,b,c,to,pole,bend)=>{const s=pos.get(B[a]),l1=len(a,b),l2=len(b,c),d=to.clone().sub(s),L=Math.min(d.length(),(l1+l2)*.995);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),o=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
      const el=s.clone().addScaledVector(d,x).addScaledVector(o,h),end=s.clone().addScaledVector(d,L),fold=o.clone().negate();
      const seg=(p,q,from,till)=>by(B[p],turn(P.get(B[q]).clone().sub(P.get(B[p])).normalize(),bend,till.clone().sub(from).normalize(),fold));
      seg(a,b,s,el);seg(b,c,el,end);pos.set(B[b],el);pos.set(B[c],end);return end;};
    for(const s of['left','right']){const f=k[s[0]+'f'],yaw=Q().setFromAxisAngle(UP,f[3]*rad),foot=B[s+'foot'],toe=B[s+'toebase'],q=yaw.clone().multiply(Q().setFromAxisAngle(X,f[4]*rad));put(B[s+'upleg']);
      // standing at ease, the feet are at least as far apart as the model was made with
      const at=V(free?mid+Math.sign(f[0])*Math.max(Math.abs(f[0])*hipY,Math.abs(P.get(foot).x-mid)):mid+f[0]*hipY,P.get(foot).y+f[1]*hipY,midZ+f[2]*hipY);
      // a raised heel turns about the ball of the foot, which stays on the floor
      const air=s==='right'?k.air:0;if(s==='right'&&k.orbit[1]){const a=k.orbit[0]*rad;at.set(mid+Math.sin(a)*k.orbit[1]*hipY,P.get(foot).y+k.orbit[2]*hipY,midZ+Math.cos(a)*k.orbit[1]*hipY);}
      if(toe){const v=P.get(toe).clone().sub(P.get(foot));at.addScaledVector(v.clone().applyQuaternion(yaw).sub(v.applyQuaternion(q)),1-air);}
      const kn=(fist?f[3]*.7+k.yaw[0]*.3:f[3]*.7)*rad,knee=V(Math.sin(kn),0,Math.cos(kn));
      // a kicking leg bends the way it swings, and its foot points along the shin
      if(air){const a=(k.orbit[0]+90)*rad;knee.multiplyScalar(1-air).add(V(Math.sin(a),.15,Math.cos(a)).multiplyScalar(air));}
      limb(s+'upleg',s+'leg',s+'foot',at,knee,V(0,0,-1));
      if(air){const lg=B[s+'leg'];q.slerp(W.get(lg).clone().multiply(R.get(lg).clone().invert()).multiply(Q().setFromAxisAngle(X,45*rad)),air);}
      by(foot,q);if(toe)by(toe,air?yaw.slerp(q,air):yaw);}
    const chest=spine[spine.length-1];for(const s of['left','right'])if(B[s+'shoulder'])put(B[s+'shoulder']);
    const base=s=>P.get(B[s+'arm']).clone().sub(P.get(chest)).applyQuaternion(W.get(chest).clone().multiply(R.get(chest).clone().invert())).add(pos.get(chest));
    const grips=base('left').add(base('right')).multiplyScalar(.5),grip=grips.clone().add(V(...k.grip).multiplyScalar(arm));
    const aimed=(u,l)=>{const up=u*rad,left=l*rad;return[V(Math.cos(up)*Math.sin(left),Math.sin(up),Math.cos(up)*Math.cos(left)),V(-Math.sin(up)*Math.sin(left),Math.cos(up),-Math.sin(up)*Math.cos(left))];};let[aim,top]=aimed(...k.aim);
    for(const s of['right','left']){const own=pair?k[s[0]+'h']:null;if(own){[aim,top]=aimed(own[3],own[4]);grip.copy(grips).add(V(own[0],own[1],own[2]).multiplyScalar(arm));}
      const m=s==='left'?1:-1,H=palm[s],hand=B[s+'hand'],sb=B[s+'shoulder'],ua=B[s+'arm'];
      // the shoulder follows the reach a little
      const fq0=fist?Q().setFromAxisAngle(UP,follow?k.yaw[1]*rad:0):null,fk=fist?k[s[0]+'h']:null,goal=fist?base('left').add(base('right')).multiplyScalar(.5).add(V(fk[0],fk[1],fk[2]).applyQuaternion(fq0).multiplyScalar(arm)):grip;
      if(sb&&free)by(sb,W.get(chest).clone().multiply(R.get(chest).clone().invert()));
      else if(sb){const from=P.get(ua).clone().sub(P.get(sb)).normalize(),cq=W.get(chest).clone().multiply(R.get(chest).clone().invert()),now=from.applyQuaternion(cq),want=goal.clone().sub(pos.get(sb)).normalize();by(sb,Q().slerp(Q().setFromUnitVectors(now,want),fist?.12:.22).multiply(cq));}
      put(ua);
      if(free){const wrist=pos.get(ua).clone().add(V(m*k.grip[0],k.grip[1],k.grip[2]).multiplyScalar(arm));limb(s+'arm',s+'forearm',s+'hand',wrist,V(m*k.out,0,-1),Z);by(hand,W.get(B[s+'forearm']).clone().multiply(R.get(B[s+'forearm']).clone().invert()));continue;}
      const pole=V(m*(.25+k.out),-1+k.out*.6,-.1).normalize();
      let hq,at;const wrap=fistful(H.reach,HANDLE*arm/.52),palmAt=q=>H.fd.clone().multiplyScalar(gun||fist?H.reach*(gun?.62:.85):wrap[0]).addScaledVector(H.pn,gun||fist?H.reach*(gun?.25:.24):wrap[1]).applyQuaternion(q),bent=(f,r)=>f==='along'?H.fd.clone().multiplyScalar(Math.cos(r)).addScaledVector(H.ac,Math.sin(r)):H.ac.clone().multiplyScalar(Math.cos(r)).addScaledVector(H.fd,Math.sin(r));
      if(fist){
        // a closed fist in line with the forearm
        const down=V(-m*(1-fk[3]),-fk[3],0).applyQuaternion(fq0);pole.applyQuaternion(fq0);let fore=goal.clone().sub(pos.get(ua)).normalize();
        for(let i=0;i<5;i++){hq=turn(H.fd,H.pn,fore,down);limb(s+'arm',s+'forearm',s+'hand',goal.clone().sub(palmAt(hq)),pole,Z);fore.lerp(pos.get(hand).clone().sub(pos.get(B[s+'forearm'])).normalize(),.7).normalize();}}
      else if(gun){
        // the barrel runs along the fingers; the free hand wraps round the first from the other side, a little lower
        if(s==='right'||pair){hq=turn(bent('along',GUN_RAKE),H.ac,aim,top);at=grip.clone();}
        // under the barrel of a long gun the palm faces up and the fingers reach across
        else if(long){const u=arm/.52;hq=turn(H.fd,H.pn,X.clone().multiplyScalar(-.72).addScaledVector(aim,.6).addScaledVector(top,.25).normalize(),top);at=grip.clone().addScaledVector(aim,(LONG.fore+(k.fore||0))*u).addScaledVector(top,LONG.up*u);}
        else{const q=Q().setFromAxisAngle(top,-32*rad);hq=turn(bent('along',.05),H.ac,aim.clone().applyQuaternion(q),top);at=grip.clone().addScaledVector(X,H.reach*.42).addScaledVector(top,-H.reach*.22).addScaledVector(aim,H.reach*.05);}
        limb(s+'arm',s+'forearm',s+'hand',at.sub(palmAt(hq)),pole,Z);}
      else{
        // both fists on the handle, the left one below. The palms face each other across it, turned a little to keep the wrists straight.
        at=grip.clone().addScaledVector(aim,s==='left'&&!pair?-H.wide*1.45:0);let fore=at.clone().sub(pos.get(ua)).normalize();
        for(let i=0;i<(pair?10:5);i++){hq=turn(bent('across',pair?KNIFE_RAKE:SABER_RAKE),H.fd,aim,pair?fore:fore.clone().multiplyScalar(.35).add(V().crossVectors(X,aim)));
          if(pair){bendBack(hq,H.fd.clone().applyQuaternion(hq),fore,WRIST.bend*rad);
            const flat=v=>v.addScaledVector(fore,-v.dot(fore)).normalize(),el=pos.get(B[s+'forearm']);
            if(i&&el){const u=flat(pos.get(ua).clone().sub(el)),a=flat(H.ac.clone().applyQuaternion(hq)),lim=WRIST.roll*rad;let t=-m*Math.atan2(V().crossVectors(u,a).dot(fore),u.dot(a));if(t<-1.75)t+=Math.PI*2; // far round is past palm down, not palm up
              hq.premultiply(Q().setFromAxisAngle(fore,-m*(clamp(t,-lim,lim)-t)));}}
          limb(s+'arm',s+'forearm',s+'hand',at.clone().sub(palmAt(hq)),pole,Z);fore.lerp(pos.get(hand).clone().sub(pos.get(B[s+'forearm'])).normalize(),.6).normalize();}}
      // half of the wrist's twist is taken by the forearm, as in a real arm
      const fb=B[s+'forearm'],fq=W.get(fb),ax=pos.get(hand).clone().sub(pos.get(fb)).normalize(),d=hq.clone().multiply(R.get(hand).clone().invert()).multiply(fq.clone().multiply(R.get(fb).clone().invert()).invert()),tw=2*Math.atan2(V(d.x,d.y,d.z).dot(ax),d.w),t=Math.atan2(Math.sin(tw),Math.cos(tw));
      set(fb,Q().setFromAxisAngle(ax,t*.5).multiply(fq));by(hand,hq.multiply(R.get(hand).clone().invert()));}
    return{W,hips:pos.get(B.hips)};};
  const used=['hips','spine','spine1','spine2','neck','head'].concat(...['left','right'].map(s=>['shoulder','arm','forearm','hand','upleg','leg','foot','toebase'].map(n=>s+n))).map(n=>B[n]).filter(Boolean),fingers=bones.filter(o=>/hand.?(thumb|index|middle|ring|pinky).?\d$/i.test(o.name)),toHips=B.hips.parent.matrixWorld.clone().invert();
  const make=name=>{const F=FIGHT[name],pair=!!PAIRS[name],gun=pair?PAIRS[name]==='gun':!!LONG.clips[name]||!!MEDIC[name]||/gun|shoot/.test(name),fist=!!FISTS[name],at=sampler(F,F.keys[0][1]),n=Math.round(F.len*30)+1,times=new Float32Array(n),hip=new Float32Array(n*3),rot=used.map(()=>new Float32Array(n*4)),prev=used.map(()=>null);
    for(let f=0;f<n;f++){const t=times[f]=F.len*f/(n-1),{W,hips}=solve(at(t),gun,name==='stand',fist,!!F.follow,pair,!!LONG.clips[name]);hips.applyMatrix4(toHips).toArray(hip,f*3);
      used.forEach((o,i)=>{const q=(W.get(o.parent)||R.get(o.parent)||o.parent.getWorldQuaternion(Q())).clone().invert().multiply(W.get(o)).normalize();if(prev[i]&&prev[i].dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);prev[i]=q;q.toArray(rot[i],f*4);});}
    const tracks=[new THREE.VectorKeyframeTrack(B.hips.name+'.position',times,hip)];used.forEach((o,i)=>tracks.push(new THREE.QuaternionKeyframeTrack(o.name+'.quaternion',times,rot[i])));
    for(const o of fingers)tracks.push(new THREE.QuaternionKeyframeTrack(o.name+'.quaternion',[0,F.len],o.quaternion.toArray().concat(o.quaternion.toArray())));return tracks;};
  for(const name of todo){const c=laterClip(name,FIGHT[name].len,()=>make(name));c.built=true;clips[name==='stand'?'wait':name]=name==='stand'?clips.wait.filter(k=>!HIP_WAIT(k)).concat(c):[c];}
}
// Everybody stands with their hands on their hips in the same way, but not all hips are as wide. akimbo in a pack.json entry moves the hands of one model:
// {left: [out, ahead, turn], right: [...]} in degrees. out and ahead swing the arm from the shoulder, turn points the fingers away from the belly.
function handsOut(sc,clip,akimbo){
  const Q=()=>new THREE.Quaternion(),of=o=>clip.tracks.find(t=>t.name===o.name+'.quaternion'),first=o=>{const t=of(o);return t?Q().fromArray(t.values,0):o.quaternion.clone();},stands=o=>{const q=Q();for(;o;o=o.parent)q.premultiply(first(o));return q;};
  const turn=(o,q)=>{const t=of(o);if(!t)return;const p=stands(o.parent),r=p.clone().invert().multiply(q).multiply(p),k=Q();for(let i=0;i<t.values.length;i+=4)k.fromArray(t.values,i).premultiply(r).toArray(t.values,i);};
  for(const s of['left','right']){const[out=0,ahead=0,away=0]=akimbo[s]||[],m=(s==='left'?1:-1)*Math.PI/180,arm=findBone(sc,new RegExp(s+'.?arm$','i')),hand=findBone(sc,new RegExp(s+'.?hand$','i'));if(!arm||!hand)continue;
    turn(hand,Q().setFromAxisAngle(new THREE.Vector3(0,1,0),away*m));turn(arm,Q().setFromEuler(new THREE.Euler(-ahead*Math.PI/180,0,out*m)));}
  return clip.tracks;
}
function modelInfo(gltf,def){
  const sc=gltf.scene;sc.updateMatrixWorld(true);let skinned=false;sc.traverse(o=>{if(o.isSkinnedMesh)skinned=true;});
  const own=!!(def&&def.custom),box=own?skinBox(sc):new THREE.Box3().setFromObject(sc),hgt=box.max.y-box.min.y;let fit=null;
  // height in a pack.json entry sets how tall a character stands, in place of the usual 1.8
  const tall=def&&+def.height||0;
  if(isFinite(hgt)&&hgt>0&&(own||tall||hgt<1.5||hgt>2.1||Math.abs(box.min.y)>.15)){const k=own?Math.min((tall||1.8)/hgt,2.6*Math.max(1,tall/1.8)/Math.max(box.max.x-box.min.x,box.max.z-box.min.z)):(tall||1.8)/hgt;fit={s:k,x:-(box.min.x+box.max.x)/2*k,y:-box.min.y*k,z:-(box.min.z+box.max.z)/2*k};}
  // lift in a pack.json entry raises a model that hovers
  if(fit&&def&&+def.lift)fit.y+=+def.lift;
  const A=gltf.animations||[],norm=n=>String(n).toLowerCase().trim().replace(/\.\d+$/,'').replace(/[\s-]+/g,'_'),want={},clips={},held=new Set();
  if(def&&def.anims)for(const k in def.anims)want[actName(k)]=[].concat(def.anims[k]);
  for(const k in ACTS){let list=[];
    if(want[k])list=want[k].map(n=>A.find(a=>a.name===n)||A.find(a=>norm(a.name)===norm(n))).filter(Boolean);
    if(!list.length)for(const n of ACTS[k]){const f=A.find(a=>norm(a.name)===n);if(f&&!list.includes(f))list.push(f);}
    if(!list.length)for(const n of[k].concat(ACT_OLD[k]||[])){const f=A.find(a=>norm(a.name)===n);if(f){list.push(f);break;}}
    if(!list.length&&ANIM[k]){const f=A.find(a=>ANIM[k].test(a.name));if(f){list.push(f);if(STANCE[k]&&k!=='celebrate'&&!/idle|wait|stand|breath|ready/i.test(f.name))held.add(f);}}
    if(list.length)clips[k]=list;}
  // Walk and run lose their travel: the hips stay over the spot where the model stands at rest. The run clips begin
  // about a metre ahead of it, so holding their first frame's place would draw a runner ahead of its tile.
  if(clips.walk)clips.walk=clips.walk.map(c=>laterClip(c.name,c.duration,()=>{const w=c.clone();for(const t of w.tracks)if(/\.position$/.test(t.name)&&/hips|root|pelvis/i.test(t.name)){const v=t.values,b=sc.getObjectByName(t.name.replace(/\.position$/,'')),at=b?b.position.toArray():[v[0],v[1],v[2]];let up=1;if(own&&b){const u=new THREE.Vector3(0,1,0).applyQuaternion(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).toArray().map(Math.abs);up=u.indexOf(Math.max(...u));}
    for(let i=0;i<v.length;i+=3)for(let k=0;k<3;k++)if(k!==up)v[i+k]=at[k];}return w.tracks;}));
  if(def&&def.akimbo&&clips.wait)clips.wait=clips.wait.map(c=>HIP_WAIT(c)?laterClip(c.name,c.duration,()=>handsOut(sc,c.clone(),def.akimbo)):c);
  const r=clips.wait||clips.ready_gun||clips.ready_swing?null:(clips.attack_shoot||clips.hit||null),rest=r?r[0]:null;
  if(skinned)fightClips(sc,clips,!!def&&def.gender==='f');
  return{skinned,fit,clips,held,rest};
}
// The first bone below m whose name fits. A figure is asked for many of them, so its bones are listed once.
const BONES=new WeakMap(),findBone=(m,re)=>{let l=BONES.get(m);if(!l){l=[];m.traverse(o=>{if(o.isBone)l.push(o);});if(l.length)BONES.set(m,l);}return l.find(o=>re.test(o.name))||null;};
// GRIP: curl in degrees for finger joints 1 to 3. hold: a weapon handle. saber: a round handle across the palm. brace: the free hand steadying a two-handed aim.
const GRIP={fist:{thumb:[20,40,35],index:[80,95,60],other:[85,95,60]},saber:{thumb:[25,35,30],index:[65,85,45],other:[75,95,55]},grip:{thumb:[25,35,30],index:[8,14,10],other:[4,88,85]},hold:{thumb:[20,25,20],index:[30,45,25],other:[70,85,55]},brace:{thumb:[10,15,10],index:[30,40,25],other:[40,50,30]},handle:{thumb:[20,40,35],index:[70,85,50],other:[70,85,50]},cradle:{thumb:[10,35,30],index:[50,55,35],other:[55,55,35]},ball:{thumb:[25,30,25],index:[50,55,35],other:[55,55,35]}};
// THUMB: a thumb does not curl like a finger, so where it closes round something each of its joints points a set way instead: [along the hand
// toward the fingers, out of the palm, to the index side]. fist: across the fingers. grip: over the web of the hand, then ahead along the side of the gun.
// saber and handle: round a handle that lies across the palm, down onto the fingers.
const THUMB={fist:[[.7,.7,.2],[.8,.3,-.35],[.3,-.35,-.8]],grip:[[.55,.8,.25],[.97,.2,.05],[.97,-.2,-.1]],saber:[[.6,.8,.05],[.85,.35,-.4],[.6,-.45,-.65]],handle:[[.6,.8,.05],[.85,.35,-.4],[.6,-.45,-.65]]};
const POSTURE={lean:8,pelvis:.5}; // shooting stance: degrees of forward lean kept, and the share of the straightening done at the pelvis
const RECOIL={chest:7,forearm:6,hand:14,at:.18,settle:.12};
const GUN_RAKE=.25; // barrel tilts up from the line of the fingers, as a pistol grip is raked
// DANGLE: a braid, ponytail or tail rigged as a chain of bones named Dangle_0, Dangle_1, ... swings on its own.
// Each joint is a point pulled down by gravity, held at its length from the joint above, drawn a little toward where
// the animation would put it (stiff, more at the root), slowed by damp, and pushed out of the body (COLLIDE capsules:
// two bones and a radius as a share of the hips-to-neck length).
const DANGLE={grav:9.8,damp:.9,stiff:[.025,.004],step:1/60};
const COLLIDE=[[/hips$/i,/spine.?2$/i,.4],[/spine.?2$/i,/neck$/i,.36],[/left.?up.?leg$/i,/left.?leg$/i,.27],[/right.?up.?leg$/i,/right.?leg$/i,.27],[/left.?arm$/i,/left.?fore.?arm$/i,.17],[/right.?arm$/i,/right.?fore.?arm$/i,.17]];
/* Hair and clothes that stood still for a while, as they do far away, still have their points where the figure was back then. It may have
   walked on or turned round since, and a skirt would whip round or turn inside out. So they go on from how they hang on the figure now. */
function hangAsSeen(m,bones,P,O){m.updateWorldMatrix(true,false);m.updateMatrixWorld(true);for(let i=0;i<bones.length;i++){P[i].setFromMatrixPosition(bones[i].matrixWorld);O[i].copy(P[i]);}}
function dangleRig(m){
  const bones=[];m.traverse(o=>{if(o.isBone&&/^Dangle_\d+$/.test(o.name))bones.push(o);});if(bones.length<2)return null;
  bones.sort((a,b)=>+a.name.slice(7)-+b.name.slice(7));
  const n=bones.length,rest=bones.map(b=>b.quaternion.clone()),V=()=>new THREE.Vector3(),P=bones.map(V),O=bones.map(V),T=bones.map(V),L=new Array(n).fill(0);
  const caps=COLLIDE.map(([a,b,r])=>[findBone(m,a),findBone(m,b),r]).filter(c=>c[0]&&c[1]),hips=findBone(m,/hips$/i),neck=findBone(m,/neck$/i);
  const a=V(),b=V(),d=V(),cur=V(),q=new THREE.Quaternion(),wq=new THREE.Quaternion(),pq=new THREE.Quaternion();let live=false,acc=0;
  const push=(p,s)=>{for(const[x,y,r]of caps){x.getWorldPosition(a);y.getWorldPosition(b);d.subVectors(b,a);const t=along(p,a,d);
    cur.copy(a).addScaledVector(d,t);const off=p.clone().sub(cur),len=off.length(),R=r*s;if(len<R&&len>1e-6)p.copy(cur).addScaledVector(off,R/len);}};
  const fix=()=>{for(let i=1;i<n;i++){d.subVectors(P[i],P[i-1]);const len=d.length()||1;P[i].copy(P[i-1]).addScaledVector(d,L[i]/len);}};
  return{update(dt,back){
    if(back&&live)hangAsSeen(m,bones,P,O);
    for(let i=0;i<n;i++)bones[i].quaternion.copy(rest[i]);if(!live)m.updateWorldMatrix(true,false);m.updateMatrixWorld(true);
    for(let i=0;i<n;i++)bones[i].getWorldPosition(T[i]);
    const s=hips&&neck?hips.getWorldPosition(a).distanceTo(neck.getWorldPosition(b)):1,far=s*3;
    if(!live||P[0].distanceTo(T[0])>far){for(let i=0;i<n;i++){P[i].copy(T[i]);O[i].copy(T[i]);if(i)L[i]=T[i].distanceTo(T[i-1]);}live=true;acc=0;}
    acc=Math.min(acc+dt,DANGLE.step*4);
    while(acc>=DANGLE.step){acc-=DANGLE.step;const h=DANGLE.step;P[0].copy(T[0]);O[0].copy(T[0]);
      for(let i=1;i<n;i++){const k=DANGLE.stiff[0]+(DANGLE.stiff[1]-DANGLE.stiff[0])*(i-1)/Math.max(1,n-2);
        cur.subVectors(P[i],O[i]).multiplyScalar(DANGLE.damp);O[i].copy(P[i]);P[i].add(cur);P[i].y-=DANGLE.grav*h*h;P[i].lerp(T[i],k);}
      fix();for(let i=1;i<n;i++)push(P[i],s);fix();}
    // turn each bone so its child lands on the simulated point
    for(let i=0;i<n-1;i++){const bo=bones[i],ch=bones[i+1];bo.getWorldPosition(a);ch.getWorldPosition(b);cur.subVectors(b,a).normalize();d.subVectors(P[i+1],a).normalize();
      if(cur.dot(d)>.99999)continue;q.setFromUnitVectors(cur,d);bo.getWorldQuaternion(wq);bo.parent.getWorldQuaternion(pq);bo.quaternion.copy(pq.invert().multiply(q.multiply(wq)));bo.updateMatrixWorld(true);}
  }};
}
// CLOTH: a coat skirt or long hair, made by tools/coat.py and tools/hair.py as columns of bones named Coat_<column>_<row> or
// Hair_<column>_<row>, moves as cloth. Each joint is a point pulled down by gravity and drawn a little toward its place on the body
// (stiff, first to last row), held at its length from the joint above and near its distance from the columns beside it (give:
// shortest and longest share), kept outside the body (limbs: two bones and a radius at each as a share of the hips-to-neck length,
// or the gap it was modelled with where that is smaller), and above the floor. A hanging arm presses a coat in (sleeves, arm).
const CLOTH={grav:9.8,damp:.9,passes:3,step:1/60,
  Coat:{stiff:[.16,.03],give:[.7,1.12],arm:.2,sleeves:[[/left.?fore.?arm$/i,/left.?hand$/i],[/left.?hand$/i,/left.?hand.?middle.?3$/i],[/right.?fore.?arm$/i,/right.?hand$/i],[/right.?hand$/i,/right.?hand.?middle.?3$/i]],
    limbs:[[/left.?up.?leg$/i,/left.?leg$/i,.27,.23],[/right.?up.?leg$/i,/right.?leg$/i,.27,.23],[/left.?leg$/i,/left.?foot$/i,.19,.16],[/right.?leg$/i,/right.?foot$/i,.19,.16],[/hips$/i,/spine$/i,.3,.3]]},
  Jacket:{stiff:[.3,.12],give:[.8,1.1],arm:0,sleeves:[],
    limbs:[[/left.?up.?leg$/i,/left.?leg$/i,.31,.25],[/right.?up.?leg$/i,/right.?leg$/i,.31,.25],[/hips$/i,/spine$/i,.33,.33]]},
  Hair:{stiff:[.12,.02],give:[.6,1.1],arm:0,sleeves:[],
    limbs:[[/hips$/i,/spine.?1$/i,.38,.34],[/spine.?1$/i,/spine.?2$/i,.34,.38],[/spine.?2$/i,/neck$/i,.38,.3],[/left.?arm$/i,/left.?fore.?arm$/i,.2,.17],[/right.?arm$/i,/right.?fore.?arm$/i,.2,.17],[/left.?up.?leg$/i,/left.?leg$/i,.3,.23],[/right.?up.?leg$/i,/right.?leg$/i,.3,.23]]}};
function clothRig(m,kind){
  let K=CLOTH[kind];const name=new RegExp('^'+kind+'_(\\d+)_(\\d+)$'),cols=[];m.traverse(o=>{const k=o.isBone&&name.exec(o.name);if(k)(cols[+k[1]]=cols[+k[1]]||[])[+k[2]]=o;});if(cols.length<2)return null;
  // a model can ask for its cloth to hang straight down in a bow, in the extras of its first joint: cloth:{hang:[stiff in the first row, last row]}
  const own=cols[0][0].userData.cloth;if(own&&Array.isArray(own.hang)&&own.hang.length===2&&own.hang.every(v=>v>=0&&v<=1))K=Object.assign({},K,{hang:own.hang});
  // a gown's skirt goes all the way round, so its last column is also tied to its first: cloth:{closed:true}
  const closed=!!(own&&own.closed);
  // legs:true, for a gown over real legs: the cloth between the joints is kept in front of the legs too, or a knee would come through it
  const wraps=closed&&own.legs===true?['left','right'].flatMap(s=>[['up.?leg','leg',.25,.24],['leg','foot',.26,.22],['foot','toe.?base',.18,.13]].map(([a,b,r,q])=>({a:findBone(m,new RegExp(s+'.?'+a+'$','i')),b:findBone(m,new RegExp(s+'.?'+b+'$','i')),r,q,p:new THREE.Vector3(),d:new THREE.Vector3()}))).filter(k=>k.a&&k.b):[];
  let seated=null;const V=()=>new THREE.Vector3(),nc=cols.length,nr=cols[0].length,at=(c,r)=>c*nr+r,bones=[].concat(...cols),n=bones.length,rest=bones.map(b=>b.quaternion.clone()),P=bones.map(V),O=bones.map(V),T=bones.map(V),down=new Float32Array(n),across=new Float32Array(n),seam=new Float32Array(cols[0].length);
  const caps=K.limbs.map(([a,b,r,q])=>({a:findBone(m,a),b:findBone(m,b),r,q,p:V(),d:V()})).filter(k=>k.a&&k.b),arms=K.sleeves.map(([a,b])=>({a:findBone(m,a),b:findBone(m,b),p:V(),d:V()})).filter(k=>k.a&&k.b),hips=findBone(m,/hips$/i),neck=findBone(m,/neck$/i),a=V(),b=V(),d=V(),e=V(),q=new THREE.Quaternion(),wq=new THREE.Quaternion(),pq=new THREE.Quaternion();
  let live=false,acc=0,size=1,floor=-1e9;const mid=V();
  // where the coat was modelled to hang, from the skin's own rest pose: how far each joint lies from each limb, as a share of size
  let sk=null;m.traverse(o=>{if(o.isSkinnedMesh)sk=sk||o.skeleton;});const home=b=>V().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(b)]).invert()),unit=hips&&neck?home(hips).distanceTo(home(neck)):1,H=bones.map(home),UPW=new THREE.Vector3(0,1,0),up=b=>{const i=sk.bones.indexOf(b);return i<0?UPW.clone():UPW.clone().transformDirection(sk.boneInverses[i]);},upL=up(cols[0][0].parent),upH=hips?up(hips):UPW,ramp=(v,lo,hi)=>Math.max(0,Math.min(1,(v-lo)/(hi-lo)));let st0=0,st1=0,thin=K.give[0];
  for(const k of caps){const s=home(k.a),v=home(k.b).sub(s);k.gap=H.map(p=>{const h=along(p,s,v);return b.copy(s).addScaledVector(v,h).distanceTo(p)/unit;});}
  const push=(p,t,i)=>{
    for(const k of arms){const h=along(p,k.p,k.d),R=(closed?.06:K.arm)*size;b.copy(k.p).addScaledVector(k.d,h);a.subVectors(p,b);if(a.lengthSq()>=R*R)continue;
      e.subVectors(mid,b);e.y=0;e.normalize();const s=a.dot(e);p.addScaledVector(e,Math.sqrt(Math.max(0,s*s-a.lengthSq()+R*R))-s);}
    for(let j=0;j<caps.length;j++){const k=caps[j];const h=along(p,k.p,k.d),R=Math.min((k.r+(k.q-k.r)*h)*size,k.gap[i]*size);b.copy(k.p).addScaledVector(k.d,h);a.subVectors(p,b);let l=a.length();if(l>=R)continue;
      if(l<R*.35){a.subVectors(t,b);l=a.length();}if(l>1e-6)p.copy(b).addScaledVector(a,R/l);}
    if(p.y<floor)p.y=floor;};
  // two joints side by side: moved apart or together only when they leave the range the cloth gives
  const tie=(i,k,len,w)=>{d.subVectors(P[k],P[i]);const l=d.length()||1e-6,t=l<len*thin?len*thin:l>len*K.give[1]?len*K.give[1]:0;if(!t)return;d.multiplyScalar((l-t)/l*w);P[i].add(d);P[k].sub(d);};
  // The arms of someone in a gown are held out from the shoulder just far enough for the elbow, hand and fingers to clear the skirt.
  const wide=closed?['left','right'].map(k=>({top:findBone(m,new RegExp(k+'.?arm$','i')),ends:['.?fore.?arm$','.?hand$','.?hand.?middle.?3$'].map(e=>findBone(m,new RegExp(k+e,'i'))).filter(Boolean)})).filter(k=>k.top):[],mc=V(),so=V(),v=V(),ax=V();let stand=1;
  const clear=()=>{
    mc.set(0,0,0);for(let c=0;c<nc;c++)mc.addScaledVector(T[at(c,0)],1/nc);
    for(const k of wide)for(let pass=0,left=1.1;pass<3&&left>.01;pass++){let most=0;b.setFromMatrixPosition(k.top.matrixWorld);so.subVectors(b,mc).setY(0).normalize();
      for(const end of k.ends){a.setFromMatrixPosition(end.matrixWorld);const low=ramp(mc.y-a.y,0,.15*size)*stand;if(!low)continue;
        // how far out the skirt reaches at this height, on this side
        d.subVectors(a,mc).setY(0);const far=d.length();if(far<1e-6)d.copy(so);else d.divideScalar(far);let R=0,sum=0;
        for(let c=0;c<nc;c++){let r=1;while(r<nr-1&&T[at(c,r)].y>a.y)r++;const hi=T[at(c,r-1)],lo=T[at(c,r)];e.copy(hi).lerp(lo,ramp(hi.y-a.y,0,Math.max(1e-6,hi.y-lo.y))).sub(mc).setY(0);const l=e.length(),g=Math.max(1e-4,e.dot(d)/(l||1))**12;R+=l*g;sum+=g;}
        const turn=Math.atan((R/sum*.95+.12*size-far)*low/a.distanceTo(b));if(turn>most){most=turn;v.copy(d).addScaledVector(so,.6).normalize();ax.subVectors(a,b).cross(v).normalize();}}
      if(most<.005)break;most=Math.min(most,left);left-=most;q.setFromAxisAngle(ax,most);k.top.getWorldQuaternion(wq);k.top.parent.getWorldQuaternion(pq);k.top.quaternion.copy(pq.invert().multiply(q.multiply(wq)));k.top.updateMatrixWorld(true);}};
  // Every point of the skirt, joints and the middles between them, lies further out from the body than the legs at that place.
  const out=wraps.length?bones.map(V):[],wrap=()=>{for(let c=0;c<nc;c++){const c2=(c+1)%nc;for(let r=1;r<nr;r++)for(let k=0;k<8;k++){const f=(k&3)/4,g=1-f,mid=k&4,i=at(c,r),j=at(c2,r);
    e.copy(out[i]).multiplyScalar(g).addScaledVector(out[j],f).normalize();v.copy(P[i]).multiplyScalar(g).addScaledVector(P[j],f);if(mid)v.multiplyScalar(.5).addScaledVector(P[i-1],g/2).addScaledVector(P[j-1],f/2);
    let most=0;for(const w of wraps){const h=along(v,w.p,w.d),R=(w.r+(w.q-w.r)*h)*size;b.copy(w.p).addScaledVector(w.d,h);a.subVectors(v,b);const s=a.dot(e),side=a.lengthSq()-s*s;if(side<R*R)most=Math.max(most,Math.sqrt(R*R-side)-s);}
    if(!most)continue;most=Math.min(most,size*.3)/(g*g+f*f);P[i].addScaledVector(e,most*g);P[j].addScaledVector(e,most*f);if(mid&&r>1){P[i-1].addScaledVector(e,most*g/2);P[j-1].addScaledVector(e,most*f/2);}}}};
  /* Someone in a gown who sits: the legs of such a model move with the skirt, so there is no cloth to work out. Each joint goes where it
     would be as part of the hips, the thighs or the shins (both together, or the cloth and shoes between them would tear): over the lap, down from the knees and round both shins. */
  const sit=()=>{const f=['left','right'].map(s=>({t:findBone(m,new RegExp(s+'.?up.?leg$','i')),k:findBone(m,new RegExp(s+'.?leg$','i'))}));if(!closed||!hips||f.some(l=>!l.t||!l.k))return false;
    const inv=o=>sk.boneInverses[sk.bones.indexOf(o)],use=[hips,f[0].t,f[0].k,f[1].t,f[1].k].map(o=>({o,inv:inv(o),M:new THREE.Matrix4()})),cen=home(f[0].t).add(home(f[1].t)).multiplyScalar(.5),leg=home(f[0].k).add(home(f[1].k)).multiplyScalar(.5).sub(cen);
    seated={use,at:bones.map(o=>inv(o).clone().invert()),M:new THREE.Matrix4(),kid:bones.map((o,i)=>(bones[i+1]||o).position.clone()),go:bones.map(()=>new THREE.Matrix4()),away:H.map((p,i)=>p.clone().sub(home(hips)).addScaledVector(upH,-p.clone().sub(home(hips)).dot(upH)).normalize()),one:V(),w:H.map(p=>{a.subVectors(p,cen);const h=a.dot(leg)/leg.lengthSq(),lap=ramp(h,0,.4),shin=ramp(h,.8,1.2),th=lap*(1-shin)/2,sh=lap*shin/2;return[1-lap,th,sh,th,sh];})};return true;};
  const place=l=>{for(const k of l){k.p.setFromMatrixPosition(k.a.matrixWorld);k.d.setFromMatrixPosition(k.b.matrixWorld).sub(k.p);}};
  const settle=()=>{for(const u of seated.use)u.M.multiplyMatrices(u.o.matrixWorld,u.inv);
    for(let i=0;i<n;i++){const G=seated.go[i],X=G.elements.fill(0);seated.w[i].forEach((w,k)=>{const s=seated.use[k].M.elements;if(w)for(let j=0;j<16;j++)X[j]+=s[j]*w;});
      if(out.length)out[i].copy(seated.away[i]).transformDirection(G);P[i].setFromMatrixPosition(G.multiply(seated.at[i]));}
    // over real legs, the lap and the front of the skirt lie on top of both
    if(out.length){size=a.setFromMatrixPosition(hips.matrixWorld).distanceTo(b.setFromMatrixPosition(neck.matrixWorld));place(wraps);for(let s=0;s<CLOTH.passes;s++)wrap();
      for(let i=0;i<n;i++)if(i%nr<nr-1){const G=seated.go[i];a.copy(seated.kid[i]).transformDirection(G);b.subVectors(P[i+1],P[i]).normalize();G.premultiply(seated.M.makeRotationFromQuaternion(q.setFromUnitVectors(a,b)));}}
    for(let c=0;c<nc;c++)for(let r=out.length?0:1;r<nr;r++){const i=at(c,r),bo=bones[i];seated.go[i].setPosition(P[i]);
      seated.M.copy(bo.parent.matrixWorld).invert().multiply(seated.go[i]).decompose(bo.position,bo.quaternion,seated.one);bo.updateMatrixWorld(true);}};
  return{sit,update(dt,back){
    if(back&&live&&!seated)hangAsSeen(m,bones,P,O);
    for(let i=0;i<n;i++)bones[i].quaternion.copy(rest[i]);if(!live)m.updateWorldMatrix(true,false);m.updateMatrixWorld(true);if(seated)return settle();
    for(let i=0;i<n;i++)T[i].setFromMatrixPosition(bones[i].matrixWorld);
    // hang: when the bone above leans well over, as in a bow, each joint is drawn to straight below its top joint instead, and less firmly.
    // Not when the hips lie down. A gown hangs so at any lean, or its hem would swing up when the weight rests on one hip.
    st0=K.stiff[0];st1=K.stiff[1];thin=K.give[0];
    if(K.hang||closed){const hang=K.hang||K.stiff;d.copy(upH).transformDirection(hips.matrixWorld);let w=ramp(d.y,.2,.5);d.copy(upL).transformDirection(cols[0][0].parent.matrixWorld);if(!closed)w*=1-ramp(d.y,.78,.92);
      st0+=(hang[0]-st0)*w;st1+=(hang[1]-st1)*w;if(closed){stand=w;thin*=.15+.85*w;st0*=.3+.7*w;st1*=w;}   // lying down, a gown collapses
      if(w>0)q.identity().slerp(wq.setFromUnitVectors(d,UPW),w);if(w>0)for(let c=0;c<nc;c++)for(let r=1;r<nr;r++)T[at(c,r)].sub(T[at(c,0)]).applyQuaternion(q).add(T[at(c,0)]);}
    mid.setFromMatrixPosition(hips.matrixWorld);
    let far=0;for(let c=0;c<nc;c++)far=Math.max(far,P[at(c,0)].distanceToSquared(T[at(c,0)]));
    if(!live||far>size*size*4){size=hips&&neck?a.setFromMatrixPosition(hips.matrixWorld).distanceTo(b.setFromMatrixPosition(neck.matrixWorld)):.5;
      for(let i=0;i<n;i++){P[i].copy(T[i]);O[i].copy(T[i]);}
      if(!live)for(let c=0;c<nc;c++)for(let r=0;r<nr;r++){const i=at(c,r);down[i]=r?T[i].distanceTo(T[i-1]):0;across[i]=c?T[i].distanceTo(T[i-nr]):0;if(!c)seam[r]=T[i].distanceTo(T[at(nc-1,r)]);}live=true;acc=0;}
    if(closed)clear();
    if(out.length)d.copy(upH).transformDirection(hips.matrixWorld);for(let i=0;i<out.length;i++){out[i].subVectors(T[i-i%nr],mc);out[i].addScaledVector(d,-out[i].dot(d)).normalize();}
    place(caps);place(arms);place(wraps);
    floor=m.parent?m.parent.getWorldPosition(a).y+(out.length?.06:.03)*size:-1e9;
    acc=Math.min(acc+dt,CLOTH.step*4);
    while(acc>=CLOTH.step){acc-=CLOTH.step;const h=CLOTH.step;
      for(let c=0;c<nc;c++){P[at(c,0)].copy(T[at(c,0)]);for(let r=1;r<nr;r++){const i=at(c,r);d.subVectors(P[i],O[i]).multiplyScalar(CLOTH.damp);O[i].copy(P[i]);P[i].add(d);P[i].y-=CLOTH.grav*h*h;P[i].lerp(T[i],st0+(st1-st0)*(r-1)/Math.max(1,nr-2));}}
      for(let s=0;s<CLOTH.passes;s++){
        for(let c=1;c<nc;c++)for(let r=1;r<nr;r++)tie(at(c-1,r),at(c,r),across[at(c,r)],.5);
        if(closed)for(let r=1;r<nr;r++)tie(at(nc-1,r),at(0,r),seam[r],.5);
        if(wraps.length)wrap();
        for(let c=0;c<nc;c++)for(let r=1;r<nr;r++){const i=at(c,r);push(P[i],T[i],i);d.subVectors(P[i],P[i-1]);P[i].copy(P[i-1]).addScaledVector(d,down[i]/(d.length()||1));}}}
    for(let c=0;c<nc;c++)for(let r=0;r<nr-1;r++){const i=at(c,r),bo=bones[i];e.setFromMatrixPosition(bo.matrixWorld);a.setFromMatrixPosition(bones[i+1].matrixWorld).sub(e).normalize();b.subVectors(P[i+1],e).normalize();
      if(a.dot(b)<.99999){q.setFromUnitVectors(a,b);bo.getWorldQuaternion(wq);bo.parent.getWorldQuaternion(pq);bo.quaternion.copy(pq.invert().multiply(q.multiply(wq)));}bo.updateMatrixWorld(true);}
  }};
}
// Where a weapon sits in a hand whose fingers run along fd, with the index side at ac and the palm facing pn. kd: wrist to knuckles.
function gripAt(kd,fd,ac,pn){
  const V=()=>new THREE.Vector3();
  // weapon frame: barrel (-Y) along the fingers, top (+Z) toward the index side, raked up a little
  const gy=fd.clone().negate(),gz=ac.clone(),gx=V().crossVectors(gy,gz);const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(gx,gy,gz));
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-GUN_RAKE));
  const palm={kd,fd,pn,at:fd.clone().multiplyScalar(kd*1.02).addScaledVector(pn,kd*.25).addScaledVector(ac,-.055),q};
  // a saber lies across the palm instead, out past the thumb, with the fingers closed round its handle
  const across=rake=>{const by=ac.clone().multiplyScalar(-Math.cos(rake)).addScaledVector(fd,-Math.sin(rake)),bz=fd.clone().addScaledVector(by,-fd.dot(by)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(by,bz),by,bz));};
  const[along,out]=fistful(kd,HANDLE),held=fd.clone().multiplyScalar(along).addScaledVector(pn,out);
  // a medkit hangs from the closed fist by its handle
  palm.kit={at:held.clone(),q:q.clone()};
  palm.blade={at:held,q:across(SABER_RAKE)};palm.knife={at:held.clone(),q:across(KNIFE_RAKE)};
  // a grenade stands upright in the hand like a can, its top at the index side, with the fingers and thumb round it
  palm.ball={at:fd.clone().multiplyScalar(kd*.95).addScaledVector(pn,kd*.2+.03),q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(gz.clone().negate(),fd),gz.clone().negate(),fd))};
  return palm;
}
function handRig(m,hand,side){
  m.updateMatrixWorld(true);const V=()=>new THREE.Vector3(),wp=o=>o.getWorldPosition(V()),hq=hand.getWorldQuaternion(new THREE.Quaternion());
  const chain=f=>{const out=[];for(let i=1;i<=3;i++){const b=findBone(hand,new RegExp(side+'.?hand.?'+f+'.?'+i+'$','i'));if(!b)return null;out.push(b);}return out;};
  const F={};for(const f of['thumb','index','middle','ring','pinky'])F[f]=chain(f);
  if(!F.index||!F.middle||!F.pinky||!F.thumb)return null;
  const loc=o=>wp(o).sub(wp(hand)).applyQuaternion(hq.clone().invert());
  // fingers: wrist to knuckles; across: pinky side to index side; palm: the way the palm faces, from which hand it is
  const base=V();['index','middle','ring','pinky'].forEach(f=>F[f]&&base.add(loc(F[f][0])));base.divideScalar(F.ring?4:3);
  const kd=base.length(),fd=base.clone().normalize(),ac=loc(F.index[0]).sub(loc(F.pinky[0]));ac.addScaledVector(fd,-ac.dot(fd)).normalize();
  const pn=side==='right'?V().crossVectors(ac,fd):V().crossVectors(fd,ac);
  const palm=gripAt(kd,fd,ac,pn);
  // each joint curls about the axis that turns it toward the palm
  const pnW=pn.clone().applyQuaternion(hq),joints=[];
  // the way a joint points: at the next bone. Some skeletons end at the third joint, with no bone at the tip: that one goes on the way the second points.
  const dirOf=(f,i)=>{const c=F[f][i].children.find(o=>o.isBone);return(c?wp(c).sub(wp(F[f][i])):wp(F[f][i]).sub(wp(F[f][i-1]||hand))).normalize();};
  for(const f in F){if(!F[f])continue;F[f].forEach((b,i)=>{const d=dirOf(f,i),ax=V().crossVectors(d,pnW);if(ax.lengthSq()<1e-6)return;
    ax.normalize().applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()).invert());joints.push({b,ax,f:f==='thumb'||f==='index'?f:'other',i});});}
  for(const k in THUMB){const D=new THREE.Quaternion();F.thumb.forEach((b,i)=>{const j=joints.find(x=>x.b===b);if(!j)return;const[x,y,z]=THUMB[k][i],to=fd.clone().multiplyScalar(x).addScaledVector(pn,y).addScaledVector(ac,z).normalize().applyQuaternion(hq);
    const pw=D.clone().multiply(b.parent.getWorldQuaternion(new THREE.Quaternion()));D.premultiply(new THREE.Quaternion().setFromUnitVectors(dirOf('thumb',i).applyQuaternion(D),to));(j.set=j.set||{})[k]=pw.invert().multiply(D.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion())));});}
  const tq=new THREE.Quaternion();
  // a joint the clip did not set this frame still holds last frame's curl, so start again from its uncurled pose
  for(const j of joints){j.pre=new THREE.Quaternion();j.post=new THREE.Quaternion();}
  const rig={palm,fingers:F,back:pn.clone().negate().applyQuaternion(hq),apply(kind,w){const G=GRIP[kind];for(const j of joints){const q=j.b.quaternion;if(q.equals(j.post))q.copy(j.pre);j.pre.copy(q);if(w>0&&j.set&&j.set[kind])q.slerp(j.set[kind],w);else if(w>0){tq.setFromAxisAngle(j.ax,G[j.f][j.i]*w*Math.PI/180);q.multiply(tq);}j.post.copy(q);}}};
  // where the middle of the closed fingers is, measured on this hand, since hands differ in shape. Then the hand is opened again.
  const hollow=kind=>{rig.apply(kind,1);m.updateMatrixWorld(true);const c=V();let n=0;for(const f of['index','middle','ring','pinky'])if(F[f])for(const b of F[f]){c.add(loc(b));n++;}rig.apply(kind,0);m.updateMatrixWorld(true);return c.divideScalar(n);};
  {const c=hollow('ball');palm.ball.at.copy(fd).multiplyScalar(Math.min(c.dot(fd),kd*.85)).addScaledVector(ac,c.dot(ac)).addScaledVector(pn,kd*.2+.03);}
  return rig;
}
// Holograms are see-through: HOLO_CLEAR.face is how solid the surfaces facing the camera are, HOLO_CLEAR.edge the outline (0 invisible, 1 solid).
// glow brightens their colour so dark ones still show up (1 = unchanged).
// The mesh is drawn twice, first into the depth buffer only, so you see the scene through the body but not its own far side.
const HOLO_CLEAR={face:.42,edge:.95,glow:1.7};
const holoDepth=new THREE.MeshBasicMaterial({colorWrite:false,transparent:true,skinning:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
function seeThrough(o){
  const m=o.material,geo=o.geometry,n=geo.index?geo.index.count:geo.attributes.position.count;
  if(geo.groups.length!==2){geo.clearGroups();geo.addGroup(0,n,0);geo.addGroup(0,n,1);}
  m.transparent=true;m.onBeforeCompile=s=>{s.uniforms.holoClear={value:new THREE.Vector3(HOLO_CLEAR.face,HOLO_CLEAR.edge,HOLO_CLEAR.glow)};
    s.fragmentShader='uniform vec3 holoClear;\n'+s.fragmentShader.replace('#include <encodings_fragment>','gl_FragColor.a=mix(holoClear.x,holoClear.y,pow(1.-abs(dot(normalize(vViewPosition),normal)),2.));gl_FragColor.rgb*=holoClear.z;\n#include <encodings_fragment>');};
  m.customProgramCacheKey=()=>'holo';o.material=[holoDepth,m];
}
// How much ground a walk or run clip covers in a second: the speed at which a planted foot slides back under the body.
const strides=new WeakMap();
function strideOf(c,clip){
  if(strides.has(clip))return strides.get(clip);let v=1.5;
  if(c.skinned&&THREE.SkeletonUtils){const m=THREE.SkeletonUtils.clone(c.gltf.scene),feet=[],mix=new THREE.AnimationMixer(m),steps=[],n=48,p=new THREE.Vector3();m.traverse(o=>{if(o.isBone&&/foot(.?[lr])?$/i.test(o.name))feet.push(o);});mix.clipAction(clip).play();let was=null;
    for(let i=0;i<=n;i++){mix.setTime(clip.duration*.999*i/n);m.updateMatrixWorld(true);const at=feet.map(b=>{p.setFromMatrixPosition(b.matrixWorld);return[p.y,p.z];});if(was)at.forEach((q,j)=>steps.push([q[0],(was[j][1]-q[1])*n/clip.duration]));was=at;}
    const low=steps.sort((a,b)=>a[0]-b[0]).slice(0,steps.length*.3|0).map(q=>q[1]).sort((a,b)=>a-b),mid=(low[low.length>>1]||0)*(c.fit?c.fit.s:1);if(mid>.4)v=mid;}
  strides.set(clip,v);return v;
}
// When the hand lets go of a grenade: the share of the throwing clip that has played by then.
const THROW={at:.475};
function buildModel(h){
  const c=PACKS[h.pack].chars[h.char];c.used=placeNo;const g=new THREE.Group(),src=c.gltf.scene,m=c.skinned&&THREE.SkeletonUtils?THREE.SkeletonUtils.clone(src):src.clone(true),mats=[],seen=new Map();
  m.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false;if(o.name.slice(0,4)==='opt_')o.visible=c.show.includes(o.name.slice(4))||c.show.includes(o.name);
    if(o.isMesh&&o.material&&o.material.clone){let k=seen.get(o.material);if(!k){k=o.material.clone();const t=c.tint[o.material.name];if(t&&k.color)try{k.color.set(t);}catch(e){}if((k.metalnessMap||c.own)&&k.metalness>.3)k.metalness=.3;seen.set(o.material,k);mats.push(k);}o.material=k;if(h.race==='holo'&&o.isSkinnedMesh)seeThrough(o);}});
  const fitG=new THREE.Group();if(c.fit){fitG.scale.setScalar(c.fit.s);fitG.position.set(c.fit.x,c.fit.y,c.fit.z);}fitG.add(m);g.add(fitG);
  let hand=m.getObjectByName('hand_r'),flip=false;if(!hand){m.traverse(o=>{if(!hand&&/right.?hand$/i.test(o.name))hand=o;});flip=!!hand;}
  // A shoulder weapon rides on the upper chest bone, placed above the right shoulder joint and pointing the way the model faces.
  let mounted=false;
  const empty=!!(h.unarmed||h.bare);let held=null,held2=null,nade=null;
  if(!empty&&WEAPONS[h.weapon]&&WEAPONS[h.weapon].shoulder){const bones=[];m.traverse(o=>{if(o.isBone)bones.push(o);});const pick=(...res)=>{for(const re of res){const b=bones.find(o=>re.test(o.name));if(b)return b;}return null;};
    const chest=pick(/spine.?2$/i,/chest/i,/spine.?1$/i,/spine$/i,/spine/i),joint=pick(/right.?arm$/i,/right.?shoulder$/i);
    if(chest&&joint){g.updateMatrixWorld(true);const p=joint.getWorldPosition(new THREE.Vector3());p.y+=.13;const mt=new THREE.Group();chest.add(mt);mt.position.copy(chest.worldToLocal(p));mt.quaternion.copy(chest.getWorldQuaternion(new THREE.Quaternion()).invert());mt.scale.setScalar(1/(chest.getWorldScale(new THREE.Vector3()).x||1));weaponMesh(mt,h.weapon,bas(0x4fe0ff),'mount');mounted=true;}}
  // Rigged hands: find the palm from the finger bones, seat the weapon in it, and curl the fingers round the grip.
  // The clips from the model maker leave the fingers almost straight, so the curl is added after the mixer each frame.
  const gripR=hand&&flip&&(!h.unarmed||h.bare)?handRig(m,hand,'right'):null,lh=gripR?findBone(m,/left.?hand$/i):null,gripL=lh?handRig(m,lh,'left'):null;
  if(hand&&!empty&&!mounted){g.updateMatrixWorld(true);const ws=hand.getWorldScale(new THREE.Vector3()).x||1,fix=new THREE.Group(),hold=new THREE.Group();fix.scale.setScalar(1/ws);fix.add(hold);hand.add(fix);held=fix;fix.name='held';
    const seat=(to,palm,w)=>{const own=w==='grenade'?palm.ball:w==='knives'?palm.knife:isKit(w)?palm.kit:null,p=own||(isBlade(w)?palm.blade:palm);to.position.copy(p.at);to.quaternion.copy(p.q);const k=new THREE.Group();k.position.set(0,.62,own||isBlade(w)?-.03:0);to.add(k);weaponMesh(k,w,bas(0x4fe0ff),-.62);};
    if(gripR){seat(hold,gripR.palm,h.weapon||'pistol');
      if(gripL&&isPair(h.weapon)){const f2=new THREE.Group(),h2=new THREE.Group();f2.scale.setScalar(1/(lh.getWorldScale(new THREE.Vector3()).x||1));f2.add(h2);f2.name='held';lh.add(f2);seat(h2,gripL.palm,h.weapon);held2=f2;}
      // a grenade for the throw: it is in the hand from the wind-up until it is let go. In the air it is drawn larger, to be seen from above
      if(WEAPON_MODEL.grenade){const f3=new THREE.Group(),h3=new THREE.Group();f3.scale.setScalar(1/ws);f3.add(h3);hand.add(f3);seat(h3,gripR.palm,'grenade');h3.scale.setScalar(.75);f3.visible=false;nade=f3;}}
    else{if(flip)fix.rotation.x=Math.PI;hold.position.y=.62;weaponMesh(hold,h.weapon||'pistol',bas(0x4fe0ff),-.7);}}
  // brass knuckles show whenever the hands are fists, and not round the grip of another weapon
  const rings=gripR&&brass(h)?(g.updateMatrixWorld(true),[...brassOn(gripR),...brassOn(gripL)]):[];for(const r of rings)r.visible=empty;
  const mixer=new THREE.AnimationMixer(m),C=c.clips,acts=new Map(),act=clip=>acts.get(clip)||(acts.set(clip,mixer.clipAction(clip)),acts.get(clip));
  const find=name=>{for(const k of ANIM_FALL[name]||[name])if(C[k])return C[k];return null;};
  // mode: 'loop' repeats, 'once' is a one-off action, 'cycle' is one of several stance clips played in turn, 'frozen' holds the first frame
  let now=null,nowMode='',shot=null,cyc=null,cycWant='',want='wait',isDown=false;
  const play=(clip,mode)=>{const a=act(clip);if(mode==='loop'&&a===now&&nowMode==='loop')return;a.reset();a.timeScale=mode==='frozen'?0:mode==='once'?Math.max(1,clip.duration/1.6):1;a.setLoop(mode==='loop'&&!c.held.has(clip)?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=true;a.play();if(now&&now!==a)a.crossFadeFrom(now,.15,false);now=a;nowMode=mode;shot=mode==='once'?a:null;cyc=mode==='cycle'?a:null;};
  // The story's own animations (moves.js): tale holds the ones this figure does until it is given another stance, in turn if there are several.
  let tale=null;
  const tell=(clip,{speed=1,fade,at=0,loop=false}={})=>{const a=act(clip);if(a===now&&!loop&&now)now.stop();a.reset();a.timeScale=speed;a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=true;a.time=at;a.play();if(now&&now!==a){const was=now;a.crossFadeFrom(was,fade==null?(clip.loop?.6:.15):fade,false);}now=a;nowMode='tale';cyc=null;shot=null;};
  const taleOf=id=>{if(!c.skinned)return null;const list=[].concat(id).slice(0,100).map(x=>PT_MOVES.find(STORY,x)).filter(Boolean);return list.length&&cut(list[0])?{list,i:0,speed:1}:null;};
  const cut=a=>PT_MOVES.clip(STORY,a,c.gltf.scene);
  const tellNext=(at=0,fade)=>{const k=cut(tale.list[tale.i%tale.list.length]);if(!k){tale=null;return rest();}tell(k,{speed:tale.speed,loop:tale.list.length===1&&k.loop,at,fade});tale.act=now;};
  // move(id or list, {once, then, speed, fade, at}) gives the seconds it takes, or 0 if this figure cannot do it. once plays it a single time and goes on to
  // then: another of the story's animations, or a stance such as 'wait'. at is how far into it to begin, in seconds; it may be more than its length.
  const move=(id,o={})=>{const T=taleOf(id);if(!T)return 0;const speed=clamp(+o.speed||1,.1,5),len=PT_MOVES.seconds,long=T.list.reduce((a,k)=>a+len(k),0)/speed;isDown=false;T.speed=speed;
    if(o.once){if(o.then!=null){tale=taleOf(o.then);if(!tale)want=actName(o.then);}const at=clamp((+o.at||0)*speed,0,len(T.list[0]));tell(cut(T.list[0]),{speed,fade:o.fade,at});shot=now;return(len(T.list[0])-at)/speed;}
    tale=T;let at=((+o.at||0)*speed)%(long*speed);while(at>len(T.list[T.i])&&T.i<T.list.length-1)at-=len(T.list[T.i++]);tellNext(Math.max(0,at),o.fade);return long;};
  const moving=()=>now&&nowMode==='tale'?now.getClip().story:'';
  const rest=()=>{if(tale){if(tale.act!==now)tellNext();return;}const list=find(want);
    if(!list){if(c.rest)play(c.rest,'frozen');else shot=null;return;}
    // someone at a place in a story (calm) leaves out the stretching and warming up that the crew does between turns
    if(want==='wait'&&h.calm){let quiet=list.filter(k=>!FIDGET.test(k.name));if(!quiet.length)quiet=c.gltf.animations.filter(k=>k.name==='fold_arms');play((quiet.length?quiet:list)[0],quiet.length?'loop':'frozen');return;}
    if(want==='wait'&&h.still){play(list[0],'frozen');return;}
    if(list.length<2){play(list[0],'loop');return;}
    if(cyc&&cyc===now&&cycWant===want)return;
    const others=list.filter(k=>!now||act(k)!==now),pickFrom=others.length?others:list;cycWant=want;play(pickFrom[Math.floor(Math.random()*pickFrom.length)],'cycle');};
  mixer.addEventListener('finished',e=>{if(isDown)return;if(e.action===shot){shot=null;rest();}else if(tale&&e.action===tale.act){if(tale.list.length>1){tale.i++;tellNext();}}else if(e.action===cyc){cyc=null;rest();}});
  // cut: walk at once, even if a shot or a flinch is still playing
  const pose=(name,cut)=>{
    if(cut&&!isDown)shot=null;const run=name==='run';name=run?'walk':actName(name);
    // some weapons are held and used in a way of their own
    if(!empty&&WEAPONS[h.weapon]&&WEAPONS[h.weapon].moves){const k=/^ready_(gun|swing)$/.test(name)?0:/^attack_(shoot|swing)$/.test(name)?1:-1;if(k>=0)name=WEAPONS[h.weapon].moves[k];}
    if(STANCE[name]){want=name;tale=null;if(!shot&&!isDown)rest();return;}
    if(isDown&&name!=='down')return;
    if(name==='walk'){tale=null;const list=find('walk');if(list&&!shot){const isRun=k=>/run|jog|sprint/i.test(k.name);play(list.find(k=>isRun(k)===run)||list[0],'loop');}return;}
    const list=find(name);if(!list)return;if(name==='down')isDown=true;const clip=list[Math.floor(Math.random()*list.length)];if(name==='attack_shoot'&&!clip.built)kick=0;play(clip,'once');
  };
  // Sets the walk or run that is playing to the speed the figure moves at, in units a second. Below 0 is backwards.
  const pace=v=>{if(now&&nowMode==='loop'&&!isDown)now.timeScale=Math.sign(v)*clamp(Math.abs(v)/strideOf(c,now.getClip()),.5,1.8);};
  // The model viewer asks for one certain clip of an action (k). after is the stance to go back to when it is over.
  const demo=(clip,k,after)=>{isDown=false;cyc=null;tale=null;want=after||'wait';if(k==='attack_shoot'&&!clip.built)kick=0;play(clip,STANCE[k]||k==='walk'?'loop':'once');if(k==='down')shot=null;};
  let wl=0,hw=0,kick=9;const brace={ready_medkit:1,use_medkit:1,ready_gun:1,attack_shoot:1,ready_swing:1,attack_swing:1,attack_slash:1,ready_rifle:1,attack_rifle:1,attack_burst:1,attack_pump:1},pair=isPair(h.weapon),blade=isBlade(h.weapon)||isKit(h.weapon);
  // Shooting: the clip bows the head, so the neck and head are turned back up to level while it plays,
  // and each shot kicks the chest, forearm and hand back a little (RECOIL, in degrees) and lets them settle.
  const neck=findBone(m,/neck$/i),head=findBone(m,/head$/i),chest=findBone(m,/spine.?2$/i)||findBone(m,/chest$/i),fore=findBone(m,/right.?fore.?arm$/i),UP=new THREE.Vector3(0,1,0),side=new THREE.Vector3(),hu=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
  const turnW=(b,axis,ang)=>{if(!b||!b.parent||!ang)return;b.parent.getWorldQuaternion(q1);q2.setFromAxisAngle(axis,ang);b.quaternion.premultiply(q1.clone().invert().multiply(q2).multiply(q1));b.updateMatrixWorld(true);};
  const level=(b,share)=>{if(!b)return;hu.set(0,1,0).applyQuaternion(b.getWorldQuaternion(q1));const ang=Math.min(hu.angleTo(UP),1.1);if(ang<.01)return;const ax=new THREE.Vector3().crossVectors(hu,UP).normalize();turnW(b,ax,ang*share*hw);};
  // Posture: the clip crouches with the hips folded, so the pelvis is tipped back (legs kept where they were),
  // the spine brought up to POSTURE.lean degrees from upright, and the arms turned down by the same amount so the aim stays level.
  const hips=findBone(m,/hips$/i),spine=findBone(m,/spine$/i)||findBone(m,/spine.?1$/i),legs=[findBone(m,/left.?up.?leg$/i),findBone(m,/right.?up.?leg$/i)],arms=[findBone(m,/left.?arm$/i),findBone(m,/right.?arm$/i)],pa=new THREE.Vector3(),pb=new THREE.Vector3(),pc=new THREE.Vector3();
  const lean=()=>{neck.getWorldPosition(pa).sub(hips.getWorldPosition(pb));pc.crossVectors(UP,pa);return Math.atan2(pc.dot(side),UP.dot(pa));};
  const straighten=()=>{if(!hips||!spine||!neck)return;const a0=lean(),fix=Math.max(0,Math.abs(a0)-POSTURE.lean*Math.PI/180)*Math.sign(a0)*hw;if(!fix)return;
    const hp=fix*POSTURE.pelvis;turnW(hips,side,-hp);for(const l of legs)turnW(l,side,hp);turnW(spine,side,-(fix-hp));for(const a of arms)turnW(a,side,fix);};
  const dang=dangleRig(m),cloth=[clothRig(m,'Coat'),clothRig(m,'Jacket'),clothRig(m,'Hair')].filter(Boolean);
  const body=c.own&&c.skinned?bodyRig(m,g):null;// weight and follow-through: body.js
  let hung=0;// the frame in which hair and clothes last moved
  const lost=h.lost==='left'?findBone(m,/left.?arm$/i):h.lost==='right'?findBone(m,/right.?arm$/i):null; // an arm they no longer have
  if(h.hat&&head)wearHat(m,head);
  // a child is not a small grown-up: the head is large for the body, the neck and the arms are slight
  const child=h.size&&h.size<CHILD.under&&head?clamp((CHILD.under-h.size)/.16,.6,1):0,slight=child?[findBone(m,/left.?shoulder$/i),findBone(m,/right.?shoulder$/i)].filter(Boolean):[];
  const after=dt=>{if(body)body.undo();shootFix(dt);if(lost)lost.scale.setScalar(.001);if(child){head.scale.setScalar(1+CHILD.head*child);for(const b of slight)b.scale.setScalar(1-CHILD.arms*child);}if(farOff)return;const back=frameNo-hung>12;hung=frameNo;
    if(body){const doing=now?keyOf(now.getClip()):'';body.update(dt,back,{off:isDown,tale:nowMode==='tale',steady:!empty&&!!brace[doing],still:doing==='wait'});}
    if(dang)dang.update(dt,back);for(const c of cloth)c.update(dt,back);};
  const shootFix=dt=>{
    // both hands close for a punch or a kick, and a weapon in the hand is out of sight until it is over
    const doing=now?keyOf(now.getClip()):'',fists=!!FISTS[doing],lob=doing==='attack_throw'&&!!shot;if(held)held.visible=!fists&&!(lob&&nade);if(held2)held2.visible=!fists;for(const r of rings)r.visible=fists||empty;
    if(nade)nade.visible=lob&&now.time<now.getClip().duration*THROW.at;
    if(gripR&&(fists||empty||mounted)){gripR.apply('fist',fists?1:.25);if(gripL)gripL.apply('fist',fists?1:.25);}
    else if(gripR){gripR.apply(nade&&nade.visible?'ball':lob?'hold':blade?'handle':'hold',1);if(gripL){const on=pair||brace[doing]?1:0;wl+=(on-wl)*Math.min(1,dt*8);gripL.apply(blade?'handle':pair?'hold':LONG.clips[doing]?'cradle':'brace',pair?1:wl);}}
    const built=now&&now.getClip().built,shooting=now&&!isDown&&!built&&keyOf(now.getClip())==='attack_shoot';hw+=((shooting?1:0)-hw)*Math.min(1,dt*10);kick+=dt;
    const k=kick<RECOIL.at?0:kick<RECOIL.at+.04?(kick-RECOIL.at)/.04:Math.exp(-(kick-RECOIL.at-.04)/RECOIL.settle);
    if(hw<.01&&k<.01)return;
    m.updateMatrixWorld(true);side.set(1,0,0).applyQuaternion(g.getWorldQuaternion(q1));
    if(hw>.01)straighten();
    if(k>.01)turnW(chest,side,-RECOIL.chest*k*Math.PI/180);
    if(hw>.01){level(neck,.5);level(head,1);}
    if(k>.01){turnW(fore,side,-RECOIL.forearm*k*Math.PI/180);turnW(hand,side,-RECOIL.hand*k*Math.PI/180);}};
  const keyOf=clip=>{for(const k in C)if(C[k].includes(clip))return k;return '';};
  rest();mixers.push({mixer,g,idle:0,after,cloth});
  // how long a throw takes until the grenade leaves the hand, and where the hands are, for what flies out of them
  const throwTime=()=>{const l=find('attack_throw');return nade&&l?Math.min(l[0].duration,1.6)*THROW.at:0;},handAt=left=>{const b=left?lh:hand;return b?b.getWorldPosition(new THREE.Vector3()):null;};
  // hair and clothes in other colors. dress: the crew screen wants to change them later
  const outfit=PT_OUTFIT.PARTS.some(k=>h[k])||h.dress?dressUp(g,h):null;if(outfit)outfit.set(h);
  return{g,mats,arms:[],pose,demo,move,moving,pace,throwTime,handAt,outfit};
}
// A pack.json lists the models of one origin, or of the enemies. Each model downloads when somebody needs it.
function registerPack(def,folder){
  const P={id:def.id,name:def.name||def.id,chars:{}};
  for(const c of def.characters)P.chars[c.id]={id:c.id,name:c.name||c.id,file:c.model,lazy:true,url:folder+c.model,key:P.id+'-'+(def.revision||1)+'-'+c.model,rev:def.revision|0||1,def:c,gender:c.gender==='m'||c.gender==='f'?c.gender:'',gltf:null,show:Array.isArray(c.show)?c.show.map(String):[],tint:c.tint&&typeof c.tint==='object'?c.tint:{}};
  PACKS[P.id]=P;
}
let packsBusy=false;
async function loadPacks(){
  if(packsBusy)return;packsBusy=true;
  for(const id of Object.values(MODEL_PACK).concat('foes'))if(!PACKS[id])try{const r=await fetch('packs/'+id+'/pack.json');if(r.ok)registerPack(await r.json(),'packs/'+id+'/');}catch(e){}
  packsBusy=false;
}
// Shown where a crew member stands while their model downloads, or if it could not be: rings of light in the origin's color.
function buildLoading(h){
  const c=new THREE.Color(RACES[h.race].css).getHex(),g=new THREE.Group(),rings=[];
  const d=disc(c,.9,.7);d.position.y=.03;g.add(d);const s=glow(c,2,.22);s.position.y=.95;g.add(s);
  for(let i=0;i<3;i++){const r=new THREE.Mesh(loadRingGeo,bas(c,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));r.rotation.x=Math.PI/2;g.add(r);rings.push(r);}
  let t=0;const update=dt=>{t+=dt;rings.forEach((r,i)=>{const k=(t*.45+i/3)%1;r.position.y=.05+k*1.75;r.material.opacity=Math.sin(k*Math.PI)*.85;});};
  update(0);mixers.push({mixer:{update},g,idle:0});
  return{g,mats:[],arms:[]};
}
const loadRingGeo=new THREE.TorusGeometry(.34,.014,6,40);
// Somebody smaller than this is drawn with the build of a child. head: how much larger the head is at most, arms: how much slighter the arms are.
const CHILD={under:.8,head:.32,arms:.14};
// A felt hat on somebody's head ("hat": true on one of the story's characters). It hangs on the bone, so it goes wherever the head goes.
function wearHat(m,head){
  m.updateWorldMatrix(true,true);const top=new THREE.Box3().setFromObject(m).max.y,at=head.getWorldPosition(new THREE.Vector3()),hat=new THREE.Group(),r=(top-at.y)*.62,felt=lam(0x54402c),band=lam(0x2a2018);hat.name='hat';hat.position.set(at.x,top-r*.42,at.z+r*.12);hat.rotation.x=-.06;
  add(hat,G.cyl,felt,0,0,0,r*1.42,r*.09,r*1.5);add(hat,G.cyl,band,0,r*.2,0,r*.9,r*.32,r*.98);add(hat,G.cyl,felt,0,r*.5,0,r*.86,r*.62,r*.94);add(hat,G.ball,felt,0,r*.8,0,r*.86,r*.2,r*.94);hat.userData.r=r;hat.updateWorldMatrix(true,true);head.attach(hat);
}
function buildHero(h){ensurePack(h);return packChar(h)?buildModel(h):buildLoading(h);}
// An act can draw an enemy type as one of the bundled character models:
// foeLooks: {trooper: {race: 'saturnian', gender: 'm', figure: 1}} in the act data (stored as a "chapter"),
// or as one of the story's characters, name included: {captain: {who: 'leader'}}.
// fists: this fight is a fist fight, so people put their weapons away. Mechs without a tool to fight with always punch.
// duelLook: how the one opponent of a duel is drawn, in place of the act's own looks.
// fightLooks: how the enemies of one fight are drawn, by kind, from "looks" on its step. {me: true} is somebody who looks like the captain.
let duelLook=null,fightLooks=null;
const isBare=(kind,fists)=>{const F=FOES[kind];return!!F&&(!!F.bare||F.model==='mech'&&F.rng===1||!!fists&&F.model==='soldier');};
function foeLook(kind,fists=fistFight){
  const ch=STORY&&run&&STORY.chapters.find(c=>c.id===run.chapter),F=FOES[kind];let L=duelLook||fightLooks&&fightLooks[kind]||ch&&ch.foeLooks&&ch.foeLooks[kind];if(!F)return null;if(F.look&&!(L&&(L.race||L.who||L.me)))L=F.look;const bare=isBare(kind,fists);
  const me=L&&L.me&&party[0],cast=me?{race:me.race,gender:me.gender,look:me.look,custom:me.custom,...PT_OUTFIT.colors(me),called:'You'}:L&&castOf(L.who),weapon=kind==='marksman'?'rifle':F.rng<=1?'saber':'pistol';
  if(!cast&&(!L||!MODEL_PACK[L.race]))return F.char?{race:F.race||'',foe:F.char,bare,unarmed:!F.captain,weapon:F.rng<=1?'saber':'pistol',still:true}:null;
  return Object.assign(cast||figureOf(L),L.called&&{called:L.called},{bare,weapon,still:true});
}
function buildFoe(kind,fists=fistFight){
  const F=FOES[kind],g=new THREE.Group(),mats=[];let arms=[];
  {const who=foeLook(kind,fists);if(who){ensurePack(who);if(packChar(who)){const b=buildHero(who);b.g.scale.setScalar(F.model==='mech'&&!who.foe?1.35:F.scale);
    // a drone has no skeleton, so it takes the plain moves; the glow is its thruster
    if(who.foe&&F.model==='drone'){const s=glow(0x4fe0ff,1.1,.45);s.position.y=1.07;b.g.add(s);return{g:b.g,mats:b.mats,arms:[]};}
    return{g:b.g,mats:b.mats,arms:[],pose:b.pose,pace:b.pace};}}}
  if(F.model==='drone'){
    const m=lam(0x8a93a8);mats.push(m);add(g,G.ico,m,0,1.65,0,.34);add(g,G.box,redM,0,1.65,.3,.16,.1,.1);
    for(let i=0;i<3;i++){const a=i/3*TAU;add(g,G.cone,m,Math.cos(a)*.42,1.65,Math.sin(a)*.42,.07,.3,.07).rotation.z=Math.PI/2*Math.cos(a);}
    const s=glow(0x4fe0ff,1.3,.55);s.position.y=1.2;g.add(s);
  }else if(F.model==='soldier'){
    const cap=!!F.captain,enf=kind==='enforcer',m=lam(cap?0x2a2f48:0x3d424e),acc=cap?bas(0xffc04a):redM;mats.push(m);
    add(g,G.box,darkM,.13,.3,0,.17,.6,.19);add(g,G.box,darkM,-.13,.3,0,.17,.6,.19);
    add(g,G.box,m,0,.92,0,enf?.66:.56,.64,.34);add(g,G.box,acc,0,1.03,.175,.3,.06,.02);
    add(g,G.ico,m,0,1.46,0,.23);add(g,G.box,acc,0,1.47,.19,.27,.06,.08);
    if(enf||cap){add(g,G.ico,m,.42,1.24,0,.17);add(g,G.ico,m,-.42,1.24,0,.17);}
    if(cap){const c=lam(0x7a1a1a);mats.push(c);add(g,G.box,c,0,.85,-.2,.62,.95,.04);}
    const ar=limb(g,m,enf?.42:.37,1.2,0,.14,.55,.14);limb(g,m,enf?-.42:-.37,1.2,0,.14,.55,.14);ar.rotation.x=-.9;arms=[ar];
    if(!isBare(kind,fists))weaponMesh(ar,kind==='marksman'?'rifle':enf?'saber':'pistol',redM);
  }else if(F.model==='beast'){
    // facing +Z like everyone else: length, height and width of the body, then the head and four legs
    const[c,l,y,w]={mole:[0x4a4038,1.5,.75,.95],rabbit:[0xc0a070,.7,.5,.4]}[kind]||[0x3a2a22,1.05,.72,.38],m=lam(c),e=bas(0xffb03a);mats.push(m);
    add(g,G.box,m,0,y,0,w,w*1.05,l);add(g,G.box,m,0,y+w*.45,l*.62,w*.7,w*.7,l*.38);for(const x of[-1,1]){add(g,G.ball,e,x*w*.2,y+w*.55,l*.82,.04);for(const z of[-1,1])add(g,G.box,m,x*w*.36,y*.3,z*l*.36,w*.22,y*.6,w*.24);}
    if(kind==='rabbit'){const n=add(g,G.cone,lam(0xf0e8d0),0,y+.38,l*.85,.05,.45,.05);n.rotation.x=.7;for(const x of[-1,1])add(g,G.box,m,x*.08,y+.5,l*.5,.07,.4,.05);}
  }else{
    const m=lam(0xc8a030);mats.push(m);
    add(g,G.box,m,0,2.1,0,1.5,1.4,1);add(g,G.box,darkM,0,1.15,0,1,.6,.8);add(g,G.box,darkM,0,3,.05,.6,.5,.6);
    add(g,G.box,amberM,0,3.02,.36,.4,.12,.06);add(g,G.box,darkM,0,2.2,.51,1.1,.14,.03);add(g,G.box,darkM,0,1.9,.51,1.1,.14,.03);
    arms=[limb(g,m,1.15,2.5,0,.5,1.6,.5),limb(g,m,-1.15,2.5,0,.5,1.6,.5)];arms.forEach(a=>add(a,G.box,darkM,0,-1.7,.1,.6,.4,.7));
    limb(g,darkM,.4,.9,0,.5,.9,.5);limb(g,darkM,-.4,.9,0,.5,.9,.5);
  }
  g.scale.setScalar(F.scale);return{g,mats,arms};
}
// Ship models. Each file is already in ship space: nose along +X, top along +Y, centred, resting just above the ground.
// The two in SHIP_FILES load when a story starts, and the Wren already for the title screen. The other enemy ships are packs/ships/<kind>.gltf.json, fetched by getShip() the first time each
// one attacks. A ship kind with no file keeps the simple shape. Ships built before a model has loaded are refilled when it arrives.
let myShip='wren';const craft=()=>PT_DATA.CRAFT[myShip]||PT_DATA.CRAFT.wren;
// Every story is written for the Wren. Once the crew flies another ship, her name is put in as the words are shown.
// A story can word a line for a crew of one: {several|alone}, as in "{We're|I'm} on {our|my} way". {count} is the size of the crew as a word. Somebody
// who waits elsewhere for a while (run.away) still counts, and before there is a crew the words for several are shown.
const crewSize=()=>party.length+((run&&run.away)||[]).length,COUNTS=['','one','two','three','four','five','six'];
const forCrew=t=>t.includes('{')?t.replace(/\{(captain|next|back|crew)\}/g,(m,w)=>crewWord(w)).replace(/\{([Tt])aken (\d{1,4})\}/g,takenWords).replace(/\{count\}/g,COUNTS[crewSize()]||'several').replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,several,alone)=>crewSize()===1?alone:several):t;
const named=t=>{if(typeof t!=='string')return t;t=forCrew(t);return myShip==='wren'||craft().own?t:t.replace(/\bWren\b/g,craft().name);};
const SHIP_FILES={wren:'wren.gltf.json',corvette:'corvette.gltf.json'},SHIP_MODEL={},shipUsed={},shipHolders=[];
function buildShip(hc,tc,kind){const g=new THREE.Group();g.userData.ship={hc,tc,kind:kind||myShip,own:!kind};shipHolders.push(g);fillShip(g);return g;}
function fillShip(g){
  const o=g.userData.ship,hc=o.hc,tc=o.tc;g.clear();shipUsed[o.kind]=placeNo;
  if(SHIP_MODEL[o.kind]){g.add(SHIP_MODEL[o.kind].clone(true));return g;}
  const hull=lam(hc||0xb8c4d8),trim=lam(tc||0x3a6fd0);
  add(g,G.box,hull,0,1.5,0,6.6,1.5,2.5);const n=add(g,G.cone,hull,4.3,1.5,0,1.05,2,1.25);n.rotation.z=-Math.PI/2;
  add(g,G.ball,lam(0x9fe8ff,{transparent:true,opacity:.55}),2.3,2.25,0,.9,.55,.8);
  add(g,G.box,trim,-.6,1.35,0,3,.16,5.2);add(g,G.box,trim,-2.9,2.6,0,1.2,1.2,.14);add(g,G.box,trim,0,1.5,1.27,5,.3,.04);
  for(const z of[-.8,.8]){add(g,G.cyl,darkM,-3.5,1.5,z,.5,.6,.5).rotation.z=Math.PI/2;const s=glow(0x4fe0ff,1.8,.8);s.position.set(-3.9,1.5,z);g.add(s);}
  for(const[x,z]of[[2,-.9],[2,.9],[-2,-.9],[-2,.9]])add(g,G.cyl,darkM,x,.4,z,.09,.8,.09);
  add(g,G.box,steelM,.8,.38,1.9,1.2,.08,1.6).rotation.x=.42;
  return g;
}
