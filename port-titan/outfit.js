// Shirt and pants colors. The models have one texture for everything, so the parts are told apart by the bones that move them:
// chest and arms make the shirt, hips and legs the pants. Head, hands, feet and bare skin keep their own colors.
window.PT_OUTFIT=(()=>{
const SHIRT=/^(spine\d?|(left|right)(shoulder|arm|forearm))$/,PANTS=/^(hips|(left|right)(upleg|leg))$/,HEAD=/^(head|neck)/,plain=n=>String(n).toLowerCase().replace(/^.*mixamorig\d*:?/,'').replace(/[^a-z0-9]/g,'');
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
const pixels=new WeakMap(),done=new WeakMap();
function read(img){let p=pixels.get(img);if(!p){const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.drawImage(img,0,0,n,n);p={n,d:g.getImageData(0,0,n,n).data};pixels.set(img,p);}return p;}
const mid=a=>{a.sort((x,y)=>x-y);return a[a.length>>1];};
// A color as [red share, green share, brightness], so that two colors can be compared by how far apart they are.
const tone=c=>{const t=c[0]+c[1]+c[2]+1e-4;return[c[0]/t,c[1]/t,Math.log2(lum(...c)+.002)*.055];},far=(a,b,l)=>Math.hypot(a[0]-b[0],a[1]-b[1],l?a[2]-b[2]:0),gray=t=>Math.hypot(t[0]-.333,t[1]-.333)<.045;
// The colors in a list of tones, commonest first, each with its share of the list.
function common(list){const m=new Map();for(const t of list){const k=Math.round(t[0]*12)+'|'+Math.round(t[1]*12)+'|'+Math.round(t[2]*14);let b=m.get(k);if(!b)m.set(k,b={n:0,t:[0,0,0]});b.n++;for(let i=0;i<3;i++)b.t[i]+=t[i];}
  return[...m.values()].sort((a,b)=>b.n-a.n).map(b=>({share:b.n/list.length,t:b.t.map(v=>v/b.n)}));}
const share=(list,t,d)=>list.length?list.filter(x=>far(x,t)<d).length/list.length:0,NONE=[-9,-9,0];
// Works out, once for each mesh, which corner belongs to what, how bright each part is, and the colors of skin, hair, shirt and pants.
function study(o,map,solid,wear){
  const g=o.geometry;if(done.has(g))return done.get(g);const P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,U=g.attributes.uv;if(!S||!W)return null;
  // packed files hold these as whole numbers
  const full=a=>!a||!a.normalized?1:({Uint8Array:255,Uint16Array:65535,Int16Array:32767,Int8Array:127})[(a.array||a.data.array).constructor.name]||1,uS=full(U),wS=full(W);
  // 1 chest, 2 arm, 3 hips and thigh, 4 shin, 5 head, 6 hand, 7 foot
  const kind=o.skeleton.bones.map(b=>{let x=b;while(x&&x.isBone){const n=plain(x.name);if(/^(coat|jacket)/.test(n))return 2;if(/arm$/.test(n))return 2;if(SHIRT.test(n))return 1;if(/^(left|right)leg$/.test(n))return 4;if(PANTS.test(n))return 3;if(HEAD.test(n)||/^hair/.test(n))return 5;if(/^(left|right)hand/.test(n))return 6;if(/^(left|right)(foot|toe)/.test(n))return 7;x=x.parent;}return 0;});
  if(!kind.includes(1)||!kind.includes(3)){done.set(g,null);return null;}
  const zone=new Float32Array(P.count*2),px=map&&map.image&&U?read(map.image):null,at=i=>{let u=U.getX(i)/uS%1.0001,v=U.getY(i)/uS%1.0001;if(u<0)u++;if(v<0)v++;const k=(Math.min(px.n-1,v*px.n|0)*px.n+Math.min(px.n-1,u*px.n|0))*4;return[lin(px.d[k]/255),lin(px.d[k+1]/255),lin(px.d[k+2]/255)];};
  const get=['getX','getY','getZ','getW'],T=[[],[],[],[],[],[],[],[]],knee=[],part=new Uint8Array(P.count),tones=[];let all=[];
  for(let i=0;i<P.count;i++){const w=[0,0,0,0,0,0,0,0];for(const f of get)w[kind[S[f](i)]]+=W[f](i)/wS;zone[i*2]=w[1]+w[2];zone[i*2+1]=w[3]+w[4];if(!px)continue;
    const c=at(i),t=tone(c),k=w.indexOf(Math.max(...w));part[i]=k;tones.push(t);T[k].push(t);if(w[3]>.15&&w[4]>.15)knee.push(t);if(k>0&&k<5)all.push([k,t,lum(...c),i]);}
  g.setAttribute('outfit',new THREE.BufferAttribute(zone,2));
  let skin=NONE,hair=NONE,top=NONE,low=NONE;const legs=T[3].concat(T[4]);
  if(px&&!solid){
    // skin is on the face and, unless there are gloves, on the hands. Hair is on the head only. Neither is what the pants are made of.
    const head=common(T[5]).filter(b=>b.share>.03&&!gray(b.t)&&b.t[2]>-.47),onHand=b=>share(T[6],b.t,.05);
    const s=head.filter(b=>onHand(b)>.12&&share(legs,b.t,.05)<.3).sort((a,b)=>b.share*onHand(b)-a.share*onHand(a))[0]||head.find(b=>share(legs,b.t,.05)<.06);if(s)skin=s.t;
    const h=head.find(b=>far(b.t,skin)>.06&&share(legs,b.t,.05)<.04&&share(T[2],b.t,.05)<.12);if(h&&wear!=='tied')hair=h.t;
    const S=surface(g);let kept=all;for(const own of[wear!=='tied'&&strands(S,part,tones,skin),bareArms(S,part,tones,skin)])if(own){for(let i=0;i<P.count;i++)if(own[i])zone[i*2]=zone[i*2+1]=0;kept=kept.filter(a=>!own[a[3]]);}
    all=kept;for(const k of[1,2,3,4])T[k]=[];for(const[k,t]of all)T[k].push(t);
    // a coat that hangs over the legs, or overalls that reach the chest, go by their color
    const most=l=>common(l.filter(t=>far(t,skin)>.05&&far(t,hair)>.05))[0],a=most(T[2]),b=most(knee);
    if((wear==='coat'||wear==='bib')&&a&&b&&far(a.t,b.t,1)>.11){top=a.t;low=b.t;}
  }
  const L=[[],[]];for(const[k,t,l]of all){if(far(t,skin)<.05||far(t,hair)<.05)continue;let leg=k>2;if(top!==NONE){const d=far(t,top,1)-far(t,low,1);if(wear==='coat'&&k===3&&d<-.03)leg=false;if(wear==='bib'&&k===1&&d>.03)leg=true;}L[+leg].push(l);}
  const r={skin,hair,top,low,coat:top!==NONE&&wear==='coat',bib:top!==NONE&&wear==='bib',mean:L.map(a=>a.length?Math.max(.004,mid(a)):.2)};done.set(g,r);return r;
}
// The surface of a mesh: its corners by place (at), because the corners of two triangles that meet are stored apart, and the places next to each.
function surface(g){
  const P=g.attributes.position,n=P.count,ids=new Map(),spot=new Int32Array(n);for(let i=0;i<n;i++){const k=P.getX(i)+'|'+P.getY(i)+'|'+P.getZ(i);let a=ids.get(k);if(a==null)ids.set(k,a=ids.size);spot[i]=a;}
  const m=ids.size,links=Array.from({length:m},()=>[]),at=Array.from({length:m},()=>[]),I=g.index,c=I?I.count:n,v=k=>I?I.getX(k):k;for(let i=0;i<n;i++)at[spot[i]].push(i);
  for(let k=0;k<c;k+=3){const a=spot[v(k)],b=spot[v(k+1)],d=spot[v(k+2)];links[a].push(b,d);links[b].push(a,d);links[d].push(a,b);}
  return{n,at,links,spot};
}
// The corners that can be reached from those that fit from, over ones that fit on. 1 for each that was.
function walk(S,from,on){
  const got=new Uint8Array(S.at.length),todo=[],out=new Uint8Array(S.n);S.at.forEach((l,a)=>{if(l.some(from)){got[a]=1;todo.push(a);}});
  while(todo.length)for(const b of S.links[todo.pop()])if(!got[b]&&S.at[b].some(on)){got[b]=1;todo.push(b);}
  for(let i=0;i<S.n;i++)out[i]=got[S.spot[i]];return out;
}
// The skin of a bare arm is paler where it shines and darker in the shade, too far from the color of the face to be told by that alone.
// So it is followed up from the hand, with more room for its color, to where the sleeve begins.
function bareArms(S,own,tones,skin){
  const hand=[],chest=[];for(let i=0;i<S.n;i++)(own[i]===6?hand:own[i]===1?chest:[]).push(tones[i]);if(skin===NONE||share(hand,skin,.05)<.3)return null;
  const cloth=common(chest.filter(t=>far(t,skin)>.06))[0],room=Math.min(.11,cloth?far(cloth.t,skin)*.5:.11);
  return walk(S,i=>own[i]===6&&far(tones[i],skin)<.05,i=>own[i]===2&&far(tones[i],skin)<room);
}
// Hair that hangs over the shoulders is moved by the chest and arm bones, so bones alone would dye it. It is found by walking over the surface
// from the hair on the head, as long as the color stays that of the hair. If nearly all of the chest and arms is reached that way,
// it was a hood or a helmet in the color of the suit, and nothing is held back.
function strands(S,own,tones,skin){
  const{at,n}=S;
  const body=[],head=[],arms=[];for(let i=0;i<n;i++){if(own[i]===5)head.push(tones[i]);else if(own[i]===3||own[i]===4)body.push(tones[i]);else if(own[i]===2)arms.push(tones[i]);}
  // a color that the legs wear as well, or the sleeves while there is little of it on the head, is cloth
  const cloth=b=>{const l=share(body,b.t,.05),a=share(arms,b.t,.05);return l>.2||a>.2&&(l>.1||b.share<.1);};
  const kinds=common(head.filter(t=>far(t,skin)>.06)).filter(b=>b.share>.04&&!cloth(b)).slice(0,14);if(!kinds.length)return null;
  const like=i=>far(tones[i],skin)>.05&&kinds.some(b=>far(tones[i],b.t,1)<.06),out=walk(S,i=>own[i]===5&&like(i),i=>own[i]!==6&&like(i));
  let got=0,all=0;for(let i=0;i<n;i++){if(own[i]===1||own[i]===2){all++;got+=out[i];}}
  return got>all*.9?null:out;
}
// Prepares a figure. The answer's set({shirt, pants}) changes the colors at once; '' brings back the model's own. null: this model has no known body parts.
// lift: how much the game brightens this figure afterwards (see brighten). The dye is made darker to match. solid: a model of one color, such as a Holo.
// wear: 'coat' for a coat that hangs over the legs, 'bib' for overalls that reach up the chest. Those are told apart by color as well.
// 'tied' for hair that never hangs over the clothes, so that clothes in the color of the hair are dyed too.
function dress(root,{lift,solid,wear}={}){
  const U={shirt:{value:new THREE.Color()},pants:{value:new THREE.Color()},use:{value:new THREE.Vector2()}},used=new Map();let any=false;
  // Where the clothes are a mesh of their own, the one with the head is the body under them, and all of it keeps its colors.
  const parts=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;const S=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,n=[0,0,0];if(!S||!W)return;const part=o.skeleton.bones.map(b=>{const k=plain(b.name);return HEAD.test(k)&&k!=='neck'?1:SHIRT.test(k)||PANTS.test(k)?2:0;});for(let i=0;i<S.count;i++)n[part[S.getX(i)]]++;parts.push({o,head:n[1],worn:n[2]});});
  const most=Math.max(0,...parts.map(p=>p.head)),under=parts.filter(p=>p.head===most&&most>200&&parts.some(q=>q!==p&&q.head<most*.1&&q.worn>p.worn*.4)).map(p=>p.o);
  root.traverse(o=>{if(!o.isSkinnedMesh||under.includes(o))return;const mats=[].concat(o.material);let m=mats[mats.length-1];if(!m.isMeshStandardMaterial)return;const I=study(o,m.map,solid,wear);if(!I)return;any=true;
    // a material that two meshes share is copied for the second, because each mesh has its own colors to look for
    const was=used.get(m),base=was?was.base:m.onBeforeCompile,key=was?was.key:m.customProgramCacheKey();if(was){m=m.clone();if(Array.isArray(o.material))o.material=[...mats.slice(0,-1),m];else o.material=m;}else used.set(m,{base,key});
    m.customProgramCacheKey=()=>key+'outfit';
    m.onBeforeCompile=s=>{base(s);Object.assign(s.uniforms,{ofShirt:U.shirt,ofPants:U.pants,ofUse:U.use,ofSkin:{value:new THREE.Vector3(...I.skin)},ofHair:{value:new THREE.Vector3(...I.hair)},ofTop:{value:new THREE.Vector3(...I.top)},ofLow:{value:new THREE.Vector3(...I.low)},ofBib:{value:I.bib?1:0},ofCoat:{value:I.coat?1:0},ofMean:{value:new THREE.Vector2(...I.mean)}});
      s.vertexShader='attribute vec2 outfit;varying vec2 vOutfit;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvOutfit=outfit;');
      s.fragmentShader='varying vec2 vOutfit;uniform vec3 ofShirt,ofPants;uniform vec3 ofSkin,ofHair,ofTop,ofLow;uniform vec2 ofUse,ofMean;uniform float ofBib,ofCoat;\nvec3 ofDye(vec3 dye,float l,float mean){float k=l/mean;k=k<1.?pow(k,.75):1.+(1.-exp(-(k-1.)*.6))*1.1;vec3 c=dye*k;return c+max(0.,k-1.)*.05;}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{float ofL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),ofT=diffuseColor.r+diffuseColor.g+diffuseColor.b+.0001;
vec3 ofC=vec3(diffuseColor.rg/ofT,log2(ofL+.002)*.055);
float ofBare=max(1.-smoothstep(.04,.065,distance(ofC.xy,ofSkin.xy)),1.-smoothstep(.04,.065,distance(ofC.xy,ofHair.xy)));ofBare*=smoothstep(.0015,.005,ofL);
float ofA=vOutfit.x+vOutfit.y,ofOn=smoothstep(.45,.6,ofA)*(1.-ofBare),ofP=smoothstep(.42,.58,vOutfit.y/max(ofA,.001));
if(ofTop.x>-1.){float d=distance(ofC,ofTop)-distance(ofC,ofLow);ofP=mix(ofP,0.,ofCoat*(1.-smoothstep(-.05,-.01,d)));ofP=mix(ofP,1.,ofBib*smoothstep(.01,.05,d));}
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofShirt,ofL,ofMean.x),ofOn*(1.-ofP)*ofUse.x);
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofPants,ofL,ofMean.y),ofOn*ofP*ofUse.y);}`);};m.needsUpdate=true;});
  if(!any)return null;
  return{set(o){for(const[k,i]of[['shirt','x'],['pants','y']]){const c=o&&/^#[0-9a-f]{6}$/i.test(o[k]||'')?o[k]:'';U.use.value[i]=c?1:0;if(c){const v=U[k].value.set(c),e=1+((lift||1)-1)*.45;v.setRGB(Math.pow(v.r,e),Math.pow(v.g,e),Math.pow(v.b,e)).convertSRGBToLinear();}}}};
}
return{dress};
})();
