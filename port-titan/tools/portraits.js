/* Draws the small pictures of every origin and look that crew creation shows (packs/people). Run it again when a crew model changes or is added:

     npm install playwright three@0.128        (in a folder above this one)
     node tools/portraits.js [terran-f0 ...]   (in the game's folder; without names it draws all 90)
*/
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const GAME=path.join(__dirname,'..'),THREE_DIR=path.join(path.dirname(require.resolve('three')),'..'),only=process.argv.slice(2);
const page=fs.readFileSync(path.join(GAME,'game/frame.js'),'utf8').replace('window.__game={','window.__game={buildHero,brighten,renderer,mixers,viewFree,');
const server=http.createServer((q,r)=>{
  const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/game/frame.js'){r.setHeader('content-type','text/javascript');return r.end(page);}
  fs.readFile(path.join(GAME,path.normalize(u)),(e,b)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/json');r.end(b);});}).listen(0,'127.0.0.1');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:200,height:200}});p.on('pageerror',e=>console.log(e.message));
  // the game's own drawing stops once it has loaded
  await p.addInitScript(()=>{const next=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.halt?0:next(f);});
  await p.route(/google|gstatic/,r=>r.fulfill({body:''}));
  await p.route(/cdnjs|jsdelivr/,r=>{const u=r.request().url();r.fulfill({path:path.join(THREE_DIR,u.includes('GLTFLoader')?'examples/js/loaders/GLTFLoader.js':u.includes('SkeletonUtils')?'examples/js/utils/SkeletonUtils.js':'build/three.min.js')});});
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForFunction(()=>window.__game&&__game.PACKS.foes);
  await p.evaluate(()=>{
    window.halt=true;const g=__game,R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(480,720);R.setClearColor(0,0);R.outputEncoding=g.renderer.outputEncoding;R.toneMapping=g.renderer.toneMapping;
    const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xa8c0f0,0x20222e,1));const sun=new THREE.DirectionalLight(0xfff0d8,.8);sun.position.set(3,6,8);s.add(sun);const lamp=new THREE.PointLight(0xfff4e6,.8,10,1.2);lamp.position.set(0,2.4,5);s.add(lamp);
    const cam=new THREE.PerspectiveCamera(17,480/720,.1,60);cam.position.set(0,1.1,7.1);cam.lookAt(0,.93,0);
    window.shot=async(race,gender,look)=>{
      const h={race,gender,look,unarmed:true,still:true,weapon:'pistol'},job=g.needChar(h,true);if(job)await job;const c=g.PACKS[h.pack].chars[h.char];if(!c.gltf)return'';
      const f=g.buildHero(h);g.brighten(f.g,race);f.g.rotation.y=-.3;s.add(f.g);f.pose('stand');for(let i=0;i<12;i++)for(const x of g.mixers)if(x.g===f.g){x.mixer.update(.03);if(x.after)x.after(.03);}
      R.render(s,cam);const url=R.domElement.toDataURL('image/webp',.86);
      s.remove(f.g);g.mixers.length=0;g.viewFree(c);return url;};});
  fs.mkdirSync(path.join(GAME,'packs/people'),{recursive:true});
  for(const race of ['mercurian','venusian','terran','martian','jovian','saturnian','uranian','neptunian','holo'])for(const g of 'fm')for(const look of[0,1,2,3,14]){
    const name=race+'-'+g+look;if(only.length&&!only.includes(name))continue;const url=await p.evaluate(a=>shot(...a),[race,g,look]);if(!url){console.log(name+': no model');continue;}
    fs.writeFileSync(path.join(GAME,'packs/people',name+'.webp'),Buffer.from(url.split(',')[1],'base64'));console.log(name);}
  await b.close();server.close();
})();
