// Prepares a Tripo enemy model for the game: plain data, fewer triangles, and for a model without a skeleton the turn from +X to +Z.
// node foe_prep.mjs in.glb out.glb triangles [yaw degrees, default -90 for models with no skeleton] [how far the shape may move, as a share of its size, default .01: leaves need about .05]
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,prune,clearNodeTransform} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptSimplifier.ready;const [,,src,dst,want,yaw,off]=process.argv,io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
io.setVertexLayout('separate');const d=await io.read(src),R=d.getRoot(),tris=()=>R.listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
for(const a of R.listAccessors())if(a.getNormalized()||[5120,5122].includes(a.getComponentType())){const n=a.getCount(),k=a.getElementSize(),f=new Float32Array(n*k),t=[];for(let i=0;i<n;i++){a.getElement(i,t);f.set(t,i*k)}a.setArray(f).setNormalized(false)}
for(const e of R.listExtensionsUsed())e.dispose();
for(const m of R.listMeshes())for(const p of m.listPrimitives())for(const s of p.listSemantics())if(!/^(POSITION|NORMAL|TEXCOORD_0|JOINTS_0|WEIGHTS_0)$/.test(s))p.setAttribute(s,null);
const was=tris();await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,want/was),error:+off||.01}),prune());
if(!R.listSkins().length){const s=R.listScenes()[0],a=(yaw==null?-90:+yaw)*Math.PI/360,n=d.createNode('facing').setRotation([0,Math.sin(a),0,Math.cos(a)]);for(const c of s.listChildren()){s.removeChild(c);n.addChild(c)}s.addChild(n);}
await io.write(dst,d);console.log(dst,was,'->',tris(),R.listSkins().map(s=>s.listJoints().map(b=>b.getName()).join(' ')));
