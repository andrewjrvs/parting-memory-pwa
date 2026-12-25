// Takes triangles out of the parts of a rigged .glb where they matter least. The weights and the picture's seams stay.
//   node simplify.mjs in.glb out.glb 13000 9000     (the most triangles for the first part, the second part, ...)
import {NodeIO} from '@gltf-transform/core';import {prune} from '@gltf-transform/functions';import {MeshoptSimplifier as S} from 'meshoptimizer';
const [src,dst,...most]=process.argv.slice(2);await S.ready;const io=new NodeIO(),d=await io.read(src),log=[];
d.getRoot().listMeshes()[0].listPrimitives().forEach((p,k)=>{
  const I=new Uint32Array(p.getIndices().getArray()),max=+(most[k]??most[most.length-1]);if(I.length/3<=max){log.push(I.length/3);return;}
  const P=new Float32Array(p.getAttribute('POSITION').getArray()),N=p.getAttribute('NORMAL').getArray(),U=p.getAttribute('TEXCOORD_0').getArray(),n=P.length/3,A=new Float32Array(n*5);
  for(let i=0;i<n;i++){A.set(N.subarray(i*3,i*3+3),i*5);A.set(U.subarray(i*2,i*2+2),i*5+3);}
  const [J]=S.simplifyWithAttributes(I,P,3,A,5,[.4,.4,.4,1,1],null,max*3,.05,[]);
  // only the points still in use are kept
  const at=new Map(),K=J.map(i=>{if(!at.has(i))at.set(i,at.size);return at.get(i);});
  for(const s of p.listSemantics()){const a=p.getAttribute(s),z=a.getElementSize(),x=a.getArray(),y=new x.constructor(at.size*z);for(const [i,t] of at)for(let c=0;c<z;c++)y[t*z+c]=x[i*z+c];p.setAttribute(s,a.clone().setArray(y));}
  p.setIndices(p.getIndices().clone().setArray(K));log.push(I.length/3+'>'+J.length/3);
});
await d.transform(prune({keepLeaves:true,keepAttributes:true,keepSolidTextures:true}));await io.write(dst,d);console.log('triangles',log.join(' '));
