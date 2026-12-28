/* Draws every weapon model from the side in plain black, for the weapon wheel in first person. tools/silhouettes.py turns the pictures into paths:

     npm install playwright                     (in a folder above this one)
     node tools/silhouettes.js /tmp/shapes      (in the game's folder)
     python3 tools/silhouettes.py /tmp/shapes   (prints FPSHAPE for index.html)
*/
const fs=require('fs'),path=require('path'),{openGame}=require('./serve.js'),out=process.argv[2]||'.';
(async()=>{
  const {page:p,close}=await openGame('weaponMesh,WEAPON_MODEL,loadWeapons');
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
  await close();
})();
