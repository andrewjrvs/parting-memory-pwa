import {NodeIO,VertexLayout} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression,KHRMeshQuantization,EXTTextureWebP} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
io.setVertexLayout(VertexLayout.SEPARATE);const d=await io.read(process.argv[2]);const R=d.getRoot();
for(const e of R.listExtensionsUsed()){console.log(e.extensionName);if(e.extensionName!=='KHR_mesh_quantization')e.dispose();}
// back to plain floats
for(const a of R.listAccessors()){const p=a.getComponentType();if(a.getNormalized()||p===5122||(p===5120)){const n=a.getCount(),k=a.getElementSize(),f=new Float32Array(n*k),t=[];for(let i=0;i<n;i++){a.getElement(i,t);f.set(t,i*k);}a.setArray(f).setNormalized(false);}}
for(const e of R.listExtensionsUsed())e.dispose();
for(const m of R.listMeshes())for(const p of m.listPrimitives()){console.log(p.listSemantics(),p.getIndices().getCount()/3);for(const s of p.listSemantics())if(!/^(POSITION|NORMAL|TEXCOORD_0|JOINTS_0|WEIGHTS_0)$/.test(s))p.setAttribute(s,null);}
for(const n of R.listNodes())if(n.getMesh())console.log(n.getName(),n.getTranslation(),n.getScale(),n.getRotation());
console.log(R.listTextures().map(t=>[t.getMimeType(),t.getImage().length,t.getSize()]),R.listSkins()[0].listJoints().slice(0,8).map(b=>b.getName()),R.listSkins()[0].listJoints().length);
await io.write(process.argv[3],d);
