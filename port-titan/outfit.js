// Hair, shirt, pants and shoe colors. The models have one texture for everything, so the parts are told apart by the bones that move them:
// chest and arms make the shirt, hips and legs the pants, feet the shoes, and the part of the head that is not the face the hair. The shaft of a boot and
// long hair are found by their color as well. Face, hands and bare skin keep their own colors.
window.PT_OUTFIT=(()=>{
const SHIRT=/^(spine\d?|(left|right)(shoulder|arm|forearm))$/,PANTS=/^(hips|(left|right)(upleg|leg))$/,HEAD=/^(head|neck)/,plain=n=>String(n).toLowerCase().replace(/^.*mixamorig\d*:?/,'').replace(/[^a-z0-9]/g,'');
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
// What cannot be worked out for the looks of the crew, by origin, gender and number of the look. A look that is not here is worked out from its colors alone.
// hair: 'none' for a helmet, a cap or a bald head, 'place' for hair in the color of the skin, which only its place on the head can tell.
// line: the hairline seen from the side, front to back, as [distance to the front, height], measured from the head's joint in heights of the head. Hair is above and behind it.
// wide: hair is also what is farther than this to the side. back: and what is farther than this behind, down to the hips. tone: the color of the hair, where a helmet or cap is there too.
// not: a color on the head that is not hair. vivid: gray on the head is not hair. low: no hair is below this height, except far behind. ears: nor farther than this to the side, below the crown.
// long: it hangs over the back as well. front: and over the chest and arms.
// boot: how far up the shin the boots go, 1 being the knee. toes: the shoes are open. covered: no skin is seen anywhere.
const NOTHING={},NO={hair:'none'},RING='#cdb9a8',at=(line,o)=>Object.assign({hair:'place',line},o),by=(line,o)=>Object.assign({line},o),LOOKS={
  'mercurian-m2':at([[1.3,1.6],[.7,1.5],[.5,.6],[.2,0]]),'mercurian-f0':at([[1.2,1.5],[.7,1.4],[.5,.6],[.3,.1]],{wide:.75}),'mercurian-f1':at([[.8,1.05],[.4,.95],[.25,.3],[.2,-.4]],{wide:.55,boot:.6,long:true}),'mercurian-f2':at([[.6,.95],[.3,.9],[.15,.5],[.05,.1]],{wide:.6}),'mercurian-f3':{tone:'#a9a4c4',long:true,line:[[9,9],[.2,9],[.19,-1]]},
  'mercurian-f14':at([[.5,.8],[.3,.8],[.15,.4],[0,.1],[-.2,-.1]]),'mercurian-m0':NO,'mercurian-m1':NO,'mercurian-m3':NO,'mercurian-m14':at([[.5,.5],[.3,.5],[.2,.2],[0,-.1]]),
  'venusian-f0':at([[.4,.66],[.22,.6],[.12,.2],[.05,-.3]],{wide:.26,long:true,front:true}),'venusian-f1':at([[.4,.62],[.25,.55],[.15,.2],[.1,-.3]],{wide:.3,long:true,front:true}),'venusian-f2':at([[.85,1.4],[.6,1.25],[.45,.7],[.35,-.5]],{wide:.58,boot:.6,long:true,front:true}),
  'venusian-f3':at([[.35,.72],[.15,.68],[.02,.3],[-.1,-.3]],{wide:.42,boot:.45,long:true}),'venusian-f14':at([[.3,.7],[.2,.55],[.08,.4],[-.02,.1],[-.2,-.05]]),'venusian-m0':at([[.42,.58],[.2,.5],[.1,.2],[0,-.3]],{wide:.3,long:true}),
  'venusian-m1':at([[.9,1.45],[.6,1.4],[.45,1.1],[.3,1.05],[.1,.6],[-.3,.35]]),'venusian-m2':at([[.9,1.35],[.6,1.2],[.45,.9],[.2,.5],[0,.1]],{boot:.5}),'venusian-m3':at([[.35,.66],[.18,.6],[.08,.35],[-.02,.1],[-.15,-.2]],{boot:.5}),
  'venusian-m14':at([[.4,.6],[.2,.55],[.1,.35],[0,.15],[-.15,-.1]]),
  'terran-f0':at([[.4,.6],[.15,.55],[.08,.1],[.05,-.3]],{wide:.25,boot:.95,long:true}),'terran-f1':by([[.6,.62],[.4,.3],[.3,-.1],[.1,-.2]],{tone:'#14110f',wide:.25}),'terran-f2':at([[.65,.62],[.4,.5],[.22,0],[0,-.4]],{wide:.4,long:true,front:true}),'terran-f3':by([[.6,9],[.06,9],[.05,-.5]],{tone:'#181412',long:true}),
  'terran-f14':by([[.35,.5],[.2,.4],[.1,.2],[-.02,0],[-.2,-.15]],{boot:.6}),'terran-m0':by([[.5,.62],[.3,.6],[.2,.35],[.1,.35],[-.1,.1],[-.3,-.05]]),'terran-m1':by([[.5,.72],[.35,.65],[.22,.45],[.1,.2],[-.05,0]]),
  'terran-m2':by([[.5,.55],[.35,.5],[.2,.2],[.05,-.3]],{wide:.3}),'terran-m3':NO,'terran-m14':by([[.4,.4],[.2,.35],[.1,.15],[-.05,0],[-.2,-.15]],{boot:.6}),
  'martian-f14':by([[.35,.35],[.2,.25],[.1,0],[-.1,-.1]],{low:-.1,toes:true}),'martian-m2':by([[.5,.6],[.3,.5],[.15,-.1],[0,-.3]]),'martian-m1':by([[.45,.4],[.3,.15],[.1,-.1],[0,-.3]]),'martian-f0':by([[.4,.5],[.32,.45],[.26,-.3]],{wide:.3}),'martian-f1':by([[.4,.45],[.27,.38],[.16,-.3]],{wide:.3}),'martian-f2':by([[.5,.7],[.3,.5],[.2,.1],[0,-.2]],{vivid:true}),'martian-f3':{hair:'none',covered:true},'martian-m3':{hair:'none',covered:true},'martian-m14':at([[.3,.55],[.2,.4],[.1,.2],[-.1,0]]),
  'jovian-m2':by([[.5,.6],[.3,.5],[.12,.35],[-.05,.1],[-.2,-.05]]),'jovian-f0':at([[.4,.76],[.3,.55],[.2,.4],[.05,.1],[-.2,-.1]],{boot:.6}),'jovian-f1':by([[.8,1.15],[.5,.95],[.36,.5],[.2,0],[.1,-.2]],{vivid:true}),'jovian-f2':at([[.6,.92],[.35,.75],[.2,.3],[.1,-.1]],{boot:.45}),'jovian-f3':NO,
  'jovian-f14':at([[.3,.6],[.15,.5],[.05,.45],[-.05,.1],[-.2,-.1]],{boot:.6}),'jovian-m0':at([[.9,1.6],[.3,1.5],[-.1,1],[-.2,.3]],{boot:.6}),'jovian-m1':NO,'jovian-m3':NO,
  'saturnian-m2':by([[.5,.6],[.2,.52],[.1,.35],[0,.1],[-.15,0]],{not:RING}),'saturnian-f2':by([[.4,.55],[.2,.5],[.05,-.3]],{wide:.3,vivid:true,not:RING}),'saturnian-f1':by([[.4,.5],[.3,.3],[.2,-.4]],{wide:.25,vivid:true}),'saturnian-f0':by([[.7,.95],[.5,.85],[.4,.3],[.3,-.3]],{wide:.3,vivid:true}),'saturnian-f3':at([[9,9],[-.15,9],[-.16,-1]],{vivid:true,boot:.7}),'saturnian-f14':by([[.4,.5],[.2,.45],[.1,.25],[-.05,.05],[-.2,-.1]],{not:RING}),'saturnian-m0':at([[.6,.55],[.4,.5],[.3,.2],[.1,0],[0,-.3]],{wide:.35,not:RING}),'saturnian-m1':at([[.4,.4],[.25,.3],[.1,.1],[0,-.1]],{vivid:true}),
  'saturnian-m3':{hair:'none',boot:.7},'saturnian-m14':by([[.6,.95],[.4,.85],[.25,.7],[.15,.5],[-.05,.15]],{not:RING}),
  'uranian-f0':by([[.45,.6],[.3,.5],[.15,.25],[0,0]],{low:-.1,boot:.8}),'uranian-f1':by([[.5,.7],[.3,.6],[.15,.3],[-.05,0]]),'uranian-f2':by([[.4,.6],[.25,.5],[.1,.3],[-.1,0]],{low:-.2}),'uranian-f3':{hair:'none',boot:.8},'uranian-f14':by([[.35,.6],[.2,.5],[.1,.3],[-.05,0]],{boot:.65}),
  'uranian-m0':by([[.4,.6],[.2,.5],[.1,.35],[-.1,0]],{low:-.12,ears:.34,boot:.6}),'uranian-m1':NO,'uranian-m2':by([[.4,.5],[.2,.28],[.1,.12],[-.1,0]],{low:-.12,ears:.31}),'uranian-m3':{hair:'none',boot:.7},'uranian-m14':at([[.4,.6],[.2,.58],[0,.45],[-.2,.1]],{boot:.65}),
  'neptunian-f1':{vivid:true},'neptunian-m14':by([[.4,.5],[.2,.4],[.1,.1],[-.1,-.05]]),'neptunian-f14':by([[.35,.5],[.2,.4],[.1,.15],[-.1,-.05]]),'neptunian-f0':{boot:.8},'neptunian-f3':NO,'neptunian-m0':{hair:'none',boot:.8},'neptunian-m1':NO,'neptunian-m2':NO,'neptunian-m3':{hair:'none',covered:true,boot:.7},
  'holo-f0':at([[.5,.57],[.3,.52],[.22,.3],[.15,-.4]],{wide:.3}),'holo-f1':at([[.6,.7],[.4,.6],[.25,.1],[.15,-.3]],{wide:.42}),'holo-f2':at([[.45,.68],[.3,.6],[.15,.2],[.05,-.4]],{wide:.3,back:-.18}),'holo-f3':at([[.9,1.1],[.5,1],[.4,.5],[.2,-.2]],{wide:.6}),
  'holo-f14':at([[.4,.65],[.2,.6],[.05,.35],[-.1,.1]]),'holo-m0':at([[.5,.4],[.3,.38],[.2,.25],[0,0]]),'holo-m1':at([[.3,.75],[.2,.6],[.05,.45],[-.1,.1]]),'holo-m2':at([[.5,.6],[.3,.5],[.15,.2],[0,-.1]]),'holo-m3':NO,'holo-m14':at([[.4,.6],[.2,.6],[0,.4],[-.2,0]])};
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
function study(o,map,solid,wear,known){
  const g=o.geometry;if(done.has(g))return done.get(g);const P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,U=g.attributes.uv;if(!S||!W)return null;
  // packed files hold these as whole numbers
  const full=a=>!a||!a.normalized?1:({Uint8Array:255,Uint16Array:65535,Int16Array:32767,Int8Array:127})[(a.array||a.data.array).constructor.name]||1,uS=full(U),wS=full(W);
  // 1 chest, 2 arm, 3 hips and thigh, 4 shin, 5 head, 6 hand, 7 foot, 8 hair with bones of its own
  const kind=o.skeleton.bones.map(b=>{let x=b;while(x&&x.isBone){const n=plain(x.name);if(/^(coat|jacket)/.test(n))return 2;if(/arm$/.test(n))return 2;if(SHIRT.test(n))return 1;if(/^(left|right)leg$/.test(n))return 4;if(PANTS.test(n))return 3;if(/^(hair|dangle)/.test(n))return 8;if(HEAD.test(n))return 5;if(/^(left|right)hand/.test(n))return 6;if(/^(left|right)(foot|toe)/.test(n))return 7;x=x.parent;}return 0;});
  if(!kind.includes(1)||!kind.includes(3)){done.set(g,null);return null;}
  const zone=new Float32Array(P.count*4),px=map&&map.image&&U?read(map.image):null,at=i=>{let u=U.getX(i)/uS%1.0001,v=U.getY(i)/uS%1.0001;if(u<0)u++;if(v<0)v++;const k=(Math.min(px.n-1,v*px.n|0)*px.n+Math.min(px.n-1,u*px.n|0))*4;return[lin(px.d[k]/255),lin(px.d[k+1]/255),lin(px.d[k+2]/255)];};
  const get=['getX','getY','getZ','getW'],T=[[],[],[],[],[],[],[],[],[]],knee=[],part=new Uint8Array(P.count),light=new Float32Array(P.count),tones=[];let all=[];
  for(let i=0;i<P.count;i++){const w=[0,0,0,0,0,0,0,0,0];for(const f of get)w[kind[S[f](i)]]+=W[f](i)/wS;zone[i*4]=w[1]+w[2];zone[i*4+1]=w[3]+w[4];zone[i*4+2]=w[7];const k=w.indexOf(Math.max(...w));part[i]=k;if(!px)continue;
    const c=at(i),t=tone(c);light[i]=lum(...c);tones.push(t);T[k].push(t);if(w[3]>.15&&w[4]>.15)knee.push(t);if(k>0&&k<5)all.push([k,t,lum(...c),i]);}
  g.setAttribute('outfit',new THREE.BufferAttribute(zone,4));
  let long=null,net=null,skin=NONE,hair=NONE,top=NONE,low=NONE;const legs=T[3].concat(T[4]);
  if(px&&!solid){
    // skin is on the face and, unless there are gloves, on the hands. Hair is on the head only. Neither is what the pants are made of.
    const head=common(T[5].concat(T[8])).filter(b=>b.share>.03&&!gray(b.t)&&b.t[2]>-.47&&!known.covered),onHand=b=>share(T[6],b.t,.05);
    const s=head.filter(b=>onHand(b)>.12&&share(legs,b.t,.05)<.3).sort((a,b)=>b.share*onHand(b)-a.share*onHand(a))[0]||head.find(b=>share(legs,b.t,.05)<.06);if(s)skin=s.t;
    const h=head.find(b=>far(b.t,skin)>.06&&share(legs,b.t,.05)<.04&&share(T[2],b.t,.05)<.12);if(h&&wear!=='tied')hair=h.t;
    const S=net=surface(g);let kept=all;for(const own of[long=wear!=='tied'&&strands(S,part.map(k=>k===8?5:k),tones,skin),bareArms(S,part,tones,skin)])if(own){for(let i=0;i<P.count;i++)if(own[i])zone[i*4]=zone[i*4+1]=0;kept=kept.filter(a=>!own[a[3]]);}
    all=kept;for(const k of[1,2,3,4])T[k]=[];for(const[k,t]of all)T[k].push(t);
    // a coat that hangs over the legs, or overalls that reach the chest, go by their color
    const most=l=>common(l.filter(t=>far(t,skin)>.05&&far(t,hair)>.05))[0],a=most(T[2]),b=most(knee);
    if((wear==='coat'||wear==='bib')&&a&&b&&far(a.t,b.t,1)>.11){top=a.t;low=b.t;}
  }
  const L=[[],[]];for(const[k,t,l]of all){if(far(t,skin)<.05||far(t,hair)<.05)continue;let leg=k>2;if(top!==NONE){const d=far(t,top,1)-far(t,low,1);if(wear==='coat'&&k===3&&d<-.03)leg=false;if(wear==='bib'&&k===1&&d>.03)leg=true;}L[+leg].push(l);}
  const feet=px?shoes(o,part,tones,light,zone,skin,solid,known):null,mane=px&&known.hair!=='none'?scalp(o,part,tones,light,zone,skin,long,known,solid,net):null;
  const r={skin,hair,top,low,feet,mane,coat:top!==NONE&&wear==='coat',bib:top!==NONE&&wear==='bib',mean:L.map(a=>a.length?Math.max(.004,mid(a)):.2)};done.set(g,r);return r;
}
// Where the bones are in the resting pose, in the same measure as the corners: joint(o)('leftfoot').
function joint(o){const back=new THREE.Matrix4().copy(o.bindMatrix).invert(),m=new THREE.Matrix4();
  return n=>{const i=o.skeleton.bones.findIndex(b=>plain(b.name)===n);return i<0?null:new THREE.Vector3().setFromMatrixPosition(m.copy(o.skeleton.boneInverses[i]).invert()).applyMatrix4(back);};}
// Marks the shoes in the third number of each corner. A boot goes up the shin as far as its color does, and ends there in a straight line.
// The answer is how bright they are, and the color of skin to keep if toes show. null: bare feet.
function shoes(o,part,tones,light,zone,skin,solid,L){
  const boot=L.boot,game=L!==NOTHING;  const foot=[],lit=[],n=part.length,P=o.geometry.attributes.position,find=joint(o);for(let i=0;i<n;i++)if(part[i]===7){foot.push(tones[i]);lit.push(light[i]);}if(!foot.length)return null;
  const bare=t=>(!game||L.toes)&&far(t,skin)<.05,shown=share(foot,skin,.05),most=game?!L.toes:shown>.25;if(!game&&most&&foot.filter(t=>far(t,skin,1)<.05).length>foot.length*.5)return null;
  const kinds=common(foot.filter(t=>most||!bare(t))).filter(b=>b.share>.08).slice(0,6),up=new Float32Array(n).fill(-1),p=new THREE.Vector3(),thigh=common(tones.filter((t,i)=>part[i]===3)).filter(b=>b.share>.08).slice(0,6);
  for(const side of['left','right']){
    const K=find(side+'leg'),A=find(side+'foot');if(!K||!A)continue;const d=K.clone().sub(A),l=d.lengthSq();
    const other=find((side==='left'?'right':'left')+'foot');for(let i=0;i<n;i++)if(part[i]===4||part[i]===7){p.fromBufferAttribute(P,i);if(!other||p.distanceToSquared(A.clone().addScaledVector(d,Math.max(0,Math.min(1,p.clone().sub(A).dot(d)/l))))<=p.distanceToSquared(other.clone().addScaledVector(d,Math.max(0,Math.min(1,p.clone().sub(other).dot(d)/l)))))up[i]=p.sub(A).dot(d)/l;}
  }
  const N=20,yes=new Float32Array(N),all=new Float32Array(N);let top=0,miss=0;
  if(!solid&&boot==null)for(let i=0;i<n;i++){const k=Math.floor(up[i]*N);if(part[i]!==4||k<0||k>=N)continue;const near=l=>Math.min(1,...l.map(b=>far(tones[i],b.t,1))),a=near(kinds);all[k]++;if(a<.06&&a<near(thigh)-.01)yes[k]++;}
  for(let k=0;k<N&&miss<2;k++)if(all[k]&&yes[k]>all[k]*.5){top=(k+1)/N;miss=0;}else if(all[k])miss++;
  if(boot)top=boot;if(top>.12)for(let i=0;i<n;i++)if(part[i]===4||part[i]===7)zone[i*4+2]=Math.max(0,Math.min(1,.5+(top-up[i])*4));
  return{mean:Math.max(.004,mid(lit)),skin:most?NONE:skin,top};
}
// Marks the hair in the fourth number of each corner, by where it is on the head and by its color, and all that hangs from it (long). L is the look's entry in LOOKS.
function scalp(o,part,tones,light,zone,skin,long,L,solid,S){
  const n=part.length,P=o.geometry.attributes.position,on=new Uint8Array(n),byPlace=L.hair==='place',find=joint(o),A=find('head'),B=find('headtopend'),F=find('leftfoot'),G=find('lefttoebase');
  if(!A||!B||!F||!G)return null;const up=B.clone().sub(A);let h=up.length();up.divideScalar(h);const front=G.clone().sub(F);front.addScaledVector(up,-front.dot(up)).normalize();
  // for each corner the distance to the front, the height above the head's joint and the distance to the side, as shares of the height of the head
  const side=new THREE.Vector3().crossVectors(up,front),p=new THREE.Vector3(),spot=i=>{p.fromBufferAttribute(P,i).sub(A);return[p.dot(front)/h,p.dot(up)/h,Math.abs(p.dot(side))/h];};
  let line=L.line;if(!line){const y=[];for(let i=0;i<n;i++)if(part[i]===5)y.push(spot(i)[1]);if(!y.length)return null;y.sort((a,b)=>a-b);h*=Math.max(.3,y[y.length*.96|0]);line=[[.7,.74],[.45,.66],[.25,.35],[.1,-.3]];}
  // the height of the hairline at this distance to the front
  const edge=z=>{if(z>=line[0][0])return line[0][1];for(let k=1;k<line.length;k++)if(z>=line[k][0]){const[a,b]=line[k],[c,d]=line[k-1];return b+(d-b)*(z-a)/(c-a);}return-1;};
  const hairy=new Uint8Array(n),crown=[],ends=[];for(let i=0;i<n;i++){const[z,y,x]=spot(i);if(part[i]===5){if(y>edge(z)||L.wide&&x>L.wide){hairy[i]=1;crown.push(i);}}
    else if(byPlace&&part[i]<4&&(L.back?z<L.back:L.long&&part[i]===1&&z<0&&y>-2&&far(tones[i],skin)<.05))on[i]=1;else if(L.front&&(part[i]===1||part[i]===2)&&y>-1)ends.push(i);}
  // A collar moves with the neck, and the ring of a Saturnian with the head. Both are told by their color: the first is that of the chest, not of the crown.
  const ref=hex=>{const c=new THREE.Color(hex).convertSRGBToLinear();return[{t:tone([c.r,c.g,c.b])}];},near=(t,l)=>l.reduce((m,b)=>Math.min(m,far(t,b.t,1)),9),high=crown.map(i=>spot(i)[1]).reduce((m,y)=>Math.max(m,y),0)*.45;
  const top=crown.filter(i=>spot(i)[1]>high&&(!L.not||near(tones[i],ref(L.not))>.05)&&(byPlace||far(tones[i],skin,1)>.04)&&!(L.vivid&&Math.hypot(tones[i][0]-.333,tones[i][1]-.333)<.07)),kinds=L.tone?ref(L.tone):common(top.map(i=>tones[i])).filter(b=>b.share>.03).slice(0,12);
  if(!kinds.length||!L.line&&top.length<crown.length*.2)return null;
  const chest=common(tones.filter((t,i)=>part[i]===1&&!on[i]&&far(t,skin)>.05)).filter(b=>b.share>.06&&near(b.t,kinds)>.03).slice(0,6),ring=L.not?ref(L.not):[],black=kinds.some(b=>b.t[2]<-.33);
  for(const i of crown){
    const t=tones[i],[z,y,x]=spot(i);if(L.low&&z>-.3&&y<L.low||L.ears&&x>L.ears&&y<.45&&z>-.15)continue;const a=black&&t[2]<-.33?0:near(t,kinds);if(near(t,ring)<.05||y<high&&near(t,chest)<a)continue;
    if(solid||(L.tone?a<.07:byPlace?a<.12:a<.09&&a<far(t,skin,1)))on[i]=1;
  }
  for(const i of ends){const a=near(tones[i],kinds);if(a<.03&&a<far(tones[i],skin,1)-.015&&a<near(tones[i],chest))on[i]=1;}
  if(L.tone&&L.long)for(let i=0;i<n;i++){if(part[i]<3&&near(tones[i],kinds)<.05)on[i]=1;}
  else if(!byPlace&&!L.tone&&long)for(let i=0;i<n;i++)if(long[i]&&part[i]!==5)on[i]=1;
  // single corners that were missed amid the hair
  if(!byPlace)for(const l of S.at.map((l,a)=>!l.every(i=>on[i])&&hairy[l[0]]&&(l.some(i=>on[i])||far(tones[l[0]],skin,1)>.03)&&S.links[a].filter(b=>S.at[b].some(i=>on[i])).length>S.links[a].length*.5?l:[]))for(const i of l)on[i]=1;
  const lit=[];for(let i=0;i<n;i++){if(part[i]===8)on[i]=1;if(on[i]){zone[i*4+3]=1;lit.push(light[i]);}}
  return lit.length<n*.004?null:{mean:Math.max(.004,mid(lit)),skin:L.hair||L.tone?NONE:skin};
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
// Prepares a figure. The answer's set({hair, shirt, pants, shoes}) changes the colors at once; '' brings back the model's own, and has tells which of the four
// this model has. null: this model has no known body parts.
// lift: how much the game brightens this figure afterwards (see brighten). The dye is made darker to match. solid: a model of one color, such as a Holo.
// wear: 'coat' for a coat that hangs over the legs, 'bib' for overalls that reach up the chest. Those are told apart by color as well.
// 'tied' for hair that never hangs over the clothes, so that clothes in the color of the hair are dyed too.
// look: the name in LOOKS of a figure that comes with the game.
function dress(root,{lift,solid,wear,look}={}){
  const L=look?LOOKS[look]||{}:NOTHING;
  const U={shirt:{value:new THREE.Color()},pants:{value:new THREE.Color()},shoes:{value:new THREE.Color()},hair:{value:new THREE.Color()},use:{value:new THREE.Vector4()}},has={hair:false,shirt:true,pants:true,shoes:false},used=new Map();let any=false;
  // Where the clothes are a mesh of their own, the one with the head is the body under them, and all of it keeps its colors.
  const parts=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;const S=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,n=[0,0,0];if(!S||!W)return;const part=o.skeleton.bones.map(b=>{const k=plain(b.name);return HEAD.test(k)&&k!=='neck'?1:SHIRT.test(k)||PANTS.test(k)?2:0;});for(let i=0;i<S.count;i++)n[part[S.getX(i)]]++;parts.push({o,head:n[1],worn:n[2]});});
  const most=Math.max(0,...parts.map(p=>p.head)),under=parts.filter(p=>p.head===most&&most>200&&parts.some(q=>q!==p&&q.head<most*.1&&q.worn>p.worn*.4)).map(p=>p.o);
  root.traverse(o=>{if(!o.isSkinnedMesh||under.includes(o))return;const mats=[].concat(o.material);let m=mats[mats.length-1];if(!m.isMeshStandardMaterial)return;const I=study(o,m.map,solid,wear,L);if(!I)return;any=true;if(I.mane)has.hair=true;if(I.feet)has.shoes=true;const feet=I.feet||{mean:.2,skin:NONE},mane=I.mane||{mean:.2,skin:NONE};
    // a material that two meshes share is copied for the second, because each mesh has its own colors to look for
    const was=used.get(m),base=was?was.base:m.onBeforeCompile,key=was?was.key:m.customProgramCacheKey();if(was){m=m.clone();if(Array.isArray(o.material))o.material=[...mats.slice(0,-1),m];else o.material=m;}else used.set(m,{base,key});
    m.customProgramCacheKey=()=>key+'outfit';
    m.onBeforeCompile=s=>{base(s);Object.assign(s.uniforms,{ofShirt:U.shirt,ofPants:U.pants,ofShoes:U.shoes,ofMane:U.hair,ofToes:{value:new THREE.Vector3(...feet.skin)},ofBrow:{value:new THREE.Vector3(...mane.skin)},ofMean2:{value:new THREE.Vector2(feet.mean,mane.mean)},ofUse:U.use,ofSkin:{value:new THREE.Vector3(...I.skin)},ofHair:{value:new THREE.Vector3(...I.hair)},ofTop:{value:new THREE.Vector3(...I.top)},ofLow:{value:new THREE.Vector3(...I.low)},ofBib:{value:I.bib?1:0},ofCoat:{value:I.coat?1:0},ofMean:{value:new THREE.Vector2(...I.mean)}});
      s.vertexShader='attribute vec4 outfit;varying vec4 vOutfit;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvOutfit=outfit;');
      s.fragmentShader='varying vec4 vOutfit;uniform vec3 ofShirt,ofPants,ofShoes,ofMane;uniform vec3 ofSkin,ofHair,ofTop,ofLow,ofToes,ofBrow;uniform vec4 ofUse;uniform vec2 ofMean,ofMean2;uniform float ofBib,ofCoat;\nvec3 ofDye(vec3 dye,float l,float mean){float k=l/mean;k=k<1.?pow(k,.75):1.+(1.-exp(-(k-1.)*.6))*1.1;vec3 c=dye*k;return c+max(0.,k-1.)*.05;}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{float ofL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),ofT=diffuseColor.r+diffuseColor.g+diffuseColor.b+.0001;
vec3 ofC=vec3(diffuseColor.rg/ofT,log2(ofL+.002)*.055);
float ofBare=max(1.-smoothstep(.04,.065,distance(ofC.xy,ofSkin.xy)),1.-smoothstep(.04,.065,distance(ofC.xy,ofHair.xy)));ofBare*=smoothstep(.0015,.005,ofL);
float ofA=vOutfit.x+vOutfit.y,ofOn=smoothstep(.45,.6,ofA)*(1.-ofBare),ofP=smoothstep(.42,.58,vOutfit.y/max(ofA,.001));
if(ofTop.x>-1.){float d=distance(ofC,ofTop)-distance(ofC,ofLow);ofP=mix(ofP,0.,ofCoat*(1.-smoothstep(-.05,-.01,d)));ofP=mix(ofP,1.,ofBib*smoothstep(.01,.05,d));}
float ofS=smoothstep(.45,.55,vOutfit.z),ofM=smoothstep(.4,.6,vOutfit.w);ofOn*=(1.-ofS)*(1.-ofM);ofS*=smoothstep(.04,.065,distance(ofC.xy,ofToes.xy));ofM*=smoothstep(.015,.03,distance(ofC,ofBrow));
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofShirt,ofL,ofMean.x),ofOn*(1.-ofP)*ofUse.x);
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofPants,ofL,ofMean.y),ofOn*ofP*ofUse.y);
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofShoes,ofL,ofMean2.x),ofS*ofUse.z);
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofMane,ofL,ofMean2.y),ofM*ofUse.w);}`);};m.needsUpdate=true;});
  if(!any)return null;
  return{has,set(o){for(const[k,i]of[['shirt','x'],['pants','y'],['shoes','z'],['hair','w']]){const c=o&&/^#[0-9a-f]{6}$/i.test(o[k]||'')?o[k]:'';U.use.value[i]=c?1:0;if(c){const v=U[k].value.set(c),e=1+((lift||1)-1)*.45;v.setRGB(Math.pow(v.r,e),Math.pow(v.g,e),Math.pow(v.b,e)).convertSRGBToLinear();}}}};
}
// The parts that take a color, and the colors that a person (h) has for them.
const PARTS=['hair','shirt','pants','shoes'],colors=h=>Object.fromEntries(PARTS.map(k=>[k,h[k]]));
return{dress,PARTS,colors};
})();
