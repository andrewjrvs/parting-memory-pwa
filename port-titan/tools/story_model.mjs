// Turns the .gltf.json that glbpack.py writes into a model for a story in the library: stories/<id>/models/<name>.glb.json
//   node story_model.mjs in.gltf.json out.glb.json        then name it in story.json and run: python3 tools/library.py stamp <id>
// Bone weights go back to plain numbers. A story's model is measured in the game with three.js r128's boneTransform(), which reads
// weights kept as whole numbers 255 times too large, and the character would then be drawn far too small to see.
import {NodeIO} from '@gltf-transform/core';import {KHRMeshQuantization} from '@gltf-transform/extensions';import fs from 'fs';import os from 'os';import path from 'path';
const [src,dst]=process.argv.slice(2),tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'story-')),'m.gltf');fs.copyFileSync(src,tmp);
const io=new NodeIO().registerExtensions([KHRMeshQuantization]),d=await io.read(tmp);
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const a=p.getAttribute('WEIGHTS_0');if(!a)continue;const n=a.getCount(),f=new Float32Array(n*4),e=[];for(let i=0;i<n;i++){a.getElement(i,e);f.set(e,i*4);}a.setNormalized(false).setArray(f);}
const glb=await io.writeBinary(d);fs.writeFileSync(dst,JSON.stringify({format:'port-titan-glb',glb:Buffer.from(glb).toString('base64')}));console.log(path.basename(dst),glb.length);
