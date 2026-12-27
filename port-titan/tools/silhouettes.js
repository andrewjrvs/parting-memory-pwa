/* Draws every weapon model from the side in plain black, for the weapon wheel in first person. tools/silhouettes.py turns the pictures into paths:

     npm install playwright                     (in a folder above this one)
     node tools/silhouettes.js /tmp/shapes      (in the game's folder)
     python3 tools/silhouettes.py /tmp/shapes   (prints FPSHAPE for index.html)
*/
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const GAME=path.join(__dirname,'..'),LIB=path.join(GAME,'pwa/lib'),out=process.argv[2]||'.';
const page=fs.readFileSync(path.join(GAME,'game/frame.js'),'utf8').replace('window.__game={','window.__game={weaponMesh,WEAPON_MODEL,loadWeapons,');
const server=http.createServer((q,r)=>{
  const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/game/frame.js'){r.setHeader('content-type','text/javascript');return r.end(page);}
  fs.readFile(path.join(GAME,path.normalize(u)),(e,b)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/json');r.end(b);});}).listen(0,'127.0.0.1');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
  await p.route(/google|gstatic/,r=>r.fulfill({body:''}));
  await p.route(/cdnjs|jsdelivr/,r=>{const n=r.request().url().split('/').pop().toLowerCase(),f=fs.readdirSync(LIB).find(x=>x.toLowerCase()===n);return f?r.fulfill({path:path.join(LIB,f),contentType:'text/javascript'}):r.abort();});
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction(()=>window.__game&&__game.state==='title');
  await p.evaluate(()=>__game.loadWeapons());await p.waitForFunction(()=>['pistol','plasma','rifle','machinegun','launcher','shotgun','hilt','sword','knife'].every(w=>__game.WEAPON_MODEL[w]));
  const shots=await p.evaluate(()=>{
    const R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),black=new THREE.MeshBasicMaterial({color:0,side:2}),all={};R.setSize(800,400);R.setClearColor(0,0);
    for(const w of['pistol','rifle','machinegun','shotgun','launcher','plasma','saber','sword','knife']){
      const s=new THREE.Scene(),a=new THREE.Group();s.add(a);__game.weaponMesh(a,w,new THREE.MeshBasicMaterial(),0);a.rotation.x=-Math.PI/2;
      // the glow round a saber's blade is left out
      s.traverse(m=>{if(m.isMesh){if(m.material.transparent&&m.material.opacity<.6)m.visible=false;else m.material=black;}});s.updateMatrixWorld(true);
      const box=new THREE.Box3().setFromObject(s),c=box.getCenter(new THREE.Vector3()),z=box.getSize(new THREE.Vector3()),h=Math.max(z.z/2,z.y)*.54,cam=new THREE.OrthographicCamera(-h*2,h*2,h,-h,.01,50);
      cam.position.set(c.x+10,c.y,c.z);cam.lookAt(c);R.render(s,cam);all[w]=R.domElement.toDataURL();}
    return all;});
  fs.mkdirSync(out,{recursive:true});for(const w in shots)fs.writeFileSync(path.join(out,w+'.png'),Buffer.from(shots[w].split(',')[1],'base64'));
  await b.close();server.close();
})();
