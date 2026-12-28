// Hair, shirt, pants and shoe colors. The models have one texture for everything, so the parts are told apart by the bones that move them:
// chest and arms make the shirt, hips and legs the pants, feet the shoes, and the part of the head that is not the face the hair. The shaft of a boot and
// long hair are found by their color as well. Face, hands and bare skin keep their own colors.
window.PT_OUTFIT=(()=>{
const SHIRT=/^(spine\d?|(left|right)(shoulder|arm|forearm))$/,PANTS=/^(hips|(left|right)(upleg|leg))$/,HEAD=/^(head|neck)/,{plainBone:plain,along}=window.PT_SHARED;
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
// What cannot be worked out for the looks of the crew, by origin, gender and number of the look. A look that is not here is worked out from its colors alone.
// hair: 'none' for a helmet, a cap or a bald head, 'place' for hair in the color of the skin, which only its place on the head can tell.
// line: the hairline seen from the side, front to back, as [distance to the front, height], measured from the head's joint in heights of the head. Hair is above and behind it.
// wide: hair is also what is farther than this to the side. back: and what is farther than this behind, down to the hips. tone: the color of the hair, where a helmet or cap is there too.
// not: a color on the head that is not hair. vivid: gray on the head is not hair. low: no hair is below this height, except far behind. ears: nor farther than this to the side, below the crown or this height (tips), and in front of this (lobe).
// nape: no hair is below this height on the neck. mask: nor below this height in front of the ears.
// long: it hangs over the back as well, no farther to the side than span. false: it does not, whatever the colors say. front: and over the chest and arms.
// boot: how far up the shin the boots go, 1 being the knee. toes: the shoes are open. legs: skin shows on the hips or legs. chest, arms: none shows there. waist: see waist(). collar: how high a collar may reach, see collar(). false: there is a helmet. sleeve: see sleeves(). hem: see hem().
// sure: all above the line is hair, whatever its color. mixed: the skin has the color of the hair in places.
// room: see ROOM, for a noble whose skin is too close to the color of the gown.
// plain: the hair is told by its marks alone, not point by point. covered: no skin is seen anywhere.
const NOTHING={},NO={hair:'none'},HELMET={hair:'none',collar:false},RING='#cdb9a8',at=(line,o)=>Object.assign({hair:'place',line},o),by=(line,o)=>Object.assign({line},o),LOOKS={
  // the nobles
  'venusian-f6':at([[.5,.78],[.35,.7],[.26,.6],[.18,.4],[.08,.3],[-.1,.1],[-.35,-.05]],{sure:true,nape:-.1,room:.21}),'venusian-m6':at([[.5,.78],[.35,.71],[.27,.62],[.19,.4],[.08,.3],[-.1,.1],[-.35,-.05]],{sure:true,nape:-.12,room:.18}),'mercurian-f6':NO,'mercurian-m6':NO,'jovian-m6':NO,'neptunian-m6':NO,
'uranian-f7':{tone:'#d8d8e0',long:true},'venusian-m7':at([[.6,.92],[.42,.84],[.32,.75],[.2,.5],[.08,.42],[-.08,.3],[-.35,0]],{sure:true,ears:.38,tips:.35,nape:-.12,boot:.62}),'saturnian-m7':{boot:.62},
  'venusian-f7':at([[.55,.85],[.4,.74],[.26,.2],[.1,-.4]],{wide:.36,long:true,front:true}),'jovian-f7':at([[.55,.62],[.38,.5],[.24,.1],[.1,-.4]],{wide:.36,long:true,front:true}),'neptunian-f7':at([[.55,.72],[.38,.6],[.24,.1],[.1,-.4]],{wide:.36,long:true,room:.12}),'saturnian-f7':at([[.55,.62],[.38,.5],[.24,.1],[.1,-.4]],{wide:.36,long:true,front:true,not:RING}),'holo-f7':at([[.55,.62],[.38,.5],[.24,.1],[.1,-.4]],{wide:.36,back:-.25,collar:false}),
  // the crew
  'neptunian-f2':{waist:.2},
  'martian-m0':{plain:true,long:false},
  'jovian-m14':{plain:true},
  'mercurian-m2':at([[1.3,1.6],[.7,1.5],[.5,.6],[.2,0]],{legs:true}),'mercurian-f0':at([[1.2,1.5],[.7,1.4],[.5,.6],[.3,.1]],{wide:.75}),'mercurian-f1':at([[.8,1.05],[.4,.95],[.25,.3],[.2,-.4]],{wide:.55,boot:.6,long:true}),'mercurian-f2':at([[.6,.95],[.3,.9],[.15,.5],[.05,.1]],{wide:.6}),'mercurian-f3':{tone:'#a9a4c4',long:true,line:[[9,9],[.2,9],[.19,-1]],legs:true},
  'mercurian-f14':at([[.5,.8],[.3,.8],[.15,.4],[0,.1],[-.2,-.1]]),'mercurian-m0':{hair:'none',waist:.18},'mercurian-m1':{hair:'none',waist:.2},'mercurian-m3':{hair:'none',legs:true,collar:false},'mercurian-m14':at([[.5,.5],[.3,.5],[.2,.2],[0,-.1]]),
  'venusian-f0':at([[.4,.66],[.22,.6],[.12,.2],[.05,-.3]],{wide:.26,long:true,front:true}),'venusian-f1':at([[.4,.62],[.25,.55],[.15,.2],[.1,-.3]],{wide:.3,long:true,front:true}),'venusian-f2':at([[.85,1.4],[.6,1.25],[.45,.7],[.35,-.5]],{wide:.58,boot:.6,long:true,front:true,waist:.03}),
  'venusian-f3':at([[.35,.72],[.15,.68],[.02,.3],[-.1,-.3]],{wide:.42,boot:.45,long:true}),'venusian-f14':at([[.3,.7],[.2,.55],[.08,.4],[-.02,.1],[-.2,-.05]]),'venusian-m0':at([[.42,.58],[.2,.5],[.1,.2],[0,-.3]],{wide:.3,long:true}),
  'venusian-m1':at([[1.2,1.8],[.9,1.75],[.8,1.65],[.72,1.5],[.65,1.15],[.5,.95],[-.3,.35]]),'venusian-m2':at([[.9,1.35],[.6,1.2],[.45,.9],[.2,.5],[0,.1]],{boot:.5}),'venusian-m3':at([[.35,.66],[.18,.6],[.08,.35],[-.02,.1],[-.15,-.2]],{boot:.5,sleeve:[1.1,3]}),
  'venusian-m14':at([[.4,.6],[.2,.55],[.1,.35],[0,.15],[-.15,-.1]],{sleeve:[.7,1.15]}),
  'terran-f0':at([[.4,.6],[.15,.55],[.08,.1],[.05,-.3]],{wide:.25,boot:.95,long:true,waist:.05,span:.45}),'terran-f1':by([[.6,.62],[.4,.3],[.3,-.1],[.1,-.2]],{tone:'#14110f',wide:.25}),'terran-f2':at([[.65,.62],[.4,.5],[.22,0],[0,-.4]],{wide:.4,long:true,front:true,legs:true,mixed:true}),'terran-f3':by([[.6,9],[.06,9],[.05,-.5]],{tone:'#181412',long:true}),
  'terran-f14':at([[.35,.62],[.25,.55],[.17,.4],[.13,.2],[0,.15],[-.05,-.1]],{boot:.6,mask:.2,nape:-.1}),'terran-m0':at([[.5,.66],[.35,.6],[.28,.55],[.2,.35],[.08,.3],[-.1,.1],[-.35,-.05]],{waist:-.29,sure:true,nape:-.12}),'terran-m1':by([[.5,.72],[.35,.65],[.22,.45],[.1,.2],[-.05,0]],{long:false}),
  'terran-m2':at([[.5,.62],[.36,.56],[.22,.42],[.14,.15],[.02,-.1],[-.05,-.4]],{wide:.3,long:false,hem:.45}),'terran-m3':HELMET,'terran-m14':by([[.4,.4],[.2,.35],[.1,.15],[-.05,0],[-.2,-.15]],{boot:.6,mask:.2,nape:-.12}),
  'martian-f14':by([[.35,.35],[.2,.25],[.1,0],[-.1,-.1]],{low:-.1,toes:true}),'martian-m2':by([[.5,.6],[.3,.5],[.15,-.1],[0,-.3]]),'martian-m1':by([[.45,.4],[.3,.15],[.1,-.1],[0,-.3]]),'martian-f0':by([[.4,.5],[.32,.45],[.26,-.3]],{wide:.3}),'martian-f1':by([[.4,.45],[.27,.38],[.16,-.3]],{wide:.3,boot:.32}),'martian-f2':by([[.5,.7],[.3,.5],[.2,.1],[0,-.2]],{vivid:true}),'martian-f3':{hair:'none',covered:true,waist:.16,collar:false},'martian-m3':{hair:'none',covered:true,waist:.2,collar:false},'martian-m14':at([[.3,.55],[.2,.4],[.1,.2],[-.1,0]],{waist:-.03}),
  'jovian-m2':at([[.6,.85],[.42,.78],[.3,.68],[.2,.5],[.15,.3],[0,.1],[-.2,-.05]],{sleeve:[1,3],hem:.62,plain:true,nape:-.05,ears:.6,tips:.7}),'jovian-f0':at([[.4,.76],[.3,.55],[.2,.4],[.05,.1],[-.2,-.1]],{boot:.6,sleeve:[.5,1.1]}),'jovian-f1':by([[.8,1.15],[.5,.95],[.36,.5],[.2,0],[.1,-.2]],{vivid:true,sleeve:[1.25,3],plain:true}),'jovian-f2':at([[.7,1],[.5,.97],[.38,.8],[.32,.5],[.2,.3],[.1,-.1]],{boot:.45,sleeve:[1,3],plain:true,ears:.6,tips:.7,lobe:.08}),'jovian-f3':{hair:'none',sleeve:[.7,3],waist:.2,collar:false},
  'jovian-f14':at([[.45,.62],[.36,.55],[.3,.4],[.25,0],[.2,-.1]],{boot:.6,ears:.42,tips:.35,lobe:0}),'jovian-m0':at([[.9,1.75],[.3,1.62],[-.1,1.05],[-.2,.3]],{boot:.6,waist:.18}),'jovian-m1':{hair:'none',sleeve:[1.3,3],waist:.18},'jovian-m3':{hair:'none',sleeve:[.55,1.45],collar:false},
  'saturnian-m2':at([[.4,.72],[.1,.62],[.05,.45],[-.02,.3],[-.15,.1],[-.25,-.1]],{not:RING,chest:true,arms:true,ears:.36,collar:-.8}),'saturnian-f2':by([[.4,.55],[.2,.5],[.05,-.3]],{wide:.3,vivid:true,not:RING,collar:-.3}),'saturnian-f1':by([[.4,.5],[.3,.3],[.2,-.4]],{wide:.25,vivid:true}),'saturnian-f0':by([[.7,.95],[.5,.85],[.4,.3],[.3,-.3]],{wide:.3,vivid:true,legs:true,waist:.2}),'saturnian-f3':at([[9,9],[-.15,9],[-.16,-1]],{vivid:true,boot:.7,collar:false}),'saturnian-f14':by([[.4,.5],[.2,.45],[.1,.25],[-.05,.05],[-.2,-.1]],{not:RING,mask:.25,nape:-.15}),'saturnian-m0':at([[.6,.55],[.4,.5],[.3,.2],[.1,0],[0,-.3]],{wide:.35,not:RING,waist:.16}),'saturnian-m1':at([[.4,.4],[.25,.3],[.1,.1],[0,-.1]],{vivid:true}),
  'saturnian-m3':{hair:'none',boot:.7,collar:false},'saturnian-m14':by([[.6,.95],[.4,.85],[.25,.7],[.15,.5],[-.05,.15]],{not:RING,waist:.05,mask:.5}),
  'uranian-f0':by([[.45,.6],[.3,.5],[.15,.25],[0,0]],{low:-.1,boot:.8,chest:true}),'uranian-f1':by([[.5,.7],[.3,.6],[.15,.3],[-.05,0]],{sleeve:[1.1,3]}),'uranian-f2':at([[.4,.72],[.28,.66],[.2,.5],[.13,.25],[.05,.1],[-.1,0]],{low:-.2,nape:-.2,ears:.42,tips:.3,hem:.7}),'uranian-f3':{hair:'none',boot:.8,chest:true,collar:false,sleeve:[.85,1.3]},'uranian-f14':by([[.35,.6],[.2,.5],[.1,.3],[-.05,0]],{boot:.65}),
  'uranian-m0':by([[.4,.6],[.2,.5],[.1,.35],[-.1,0]],{low:-.12,ears:.34,boot:.6,chest:true,arms:true,nape:-.1}),'uranian-m1':{hair:'none',sleeve:[1.1,3]},'uranian-m2':by([[.4,.55],[.3,.5],[.22,.4],[.12,.2],[0,.12],[-.1,0]],{low:-.12,ears:.36,sleeve:[1.3,3],long:false,nape:-.15}),'uranian-m3':{hair:'none',boot:.7,waist:.28,sleeve:[1.1,3],collar:false},'uranian-m14':at([[.4,.6],[.2,.58],[0,.45],[-.2,.1]],{boot:.65}),
  'neptunian-f1':{vivid:true,sleeve:[.95,3],waist:.08,boot:.4},'neptunian-m14':by([[.4,.5],[.2,.4],[.1,.1],[-.1,-.05]],{waist:-.13}),'neptunian-f14':by([[.35,.5],[.2,.4],[.1,.15],[-.1,-.05]],{chest:true}),'neptunian-f0':{boot:.8},'neptunian-f3':HELMET,'neptunian-m0':{hair:'none',boot:.8,waist:.22,chest:true,arms:true},'neptunian-m1':NO,'neptunian-m2':{hair:'none',waist:.2,sleeve:[1.2,3]},'neptunian-m3':{hair:'none',covered:true,boot:.7,collar:false},
  'holo-f0':at([[.5,.57],[.3,.52],[.22,.3],[.15,-.4]],{wide:.3}),'holo-f1':at([[.6,.7],[.4,.6],[.25,.1],[.15,-.3]],{wide:.42}),'holo-f2':at([[.45,.68],[.3,.6],[.15,.2],[.05,-.4]],{wide:.3,back:-.18}),'holo-f3':at([[.9,1.1],[.5,1],[.4,.5],[.2,-.2]],{wide:.6}),
  'holo-f14':at([[.4,.65],[.2,.6],[.05,.35],[-.1,.1]]),'holo-m0':at([[.5,.4],[.3,.38],[.2,.25],[0,0]]),'holo-m1':at([[.3,.75],[.2,.6],[.05,.45],[-.1,.1]]),'holo-m2':at([[.5,.6],[.3,.5],[.15,.2],[0,-.1]]),'holo-m3':NO,'holo-m14':at([[.4,.6],[.2,.6],[0,.4],[-.2,0]])};
// Venusians are made of slime, so their skin and hair take one color together. The hair is found by LOOKS, the skin by its color. For a look that needs help with that:
// is: the colors of the skin, in light and shade. not: colors near them that are not slime, such as pale cloth. face: all of the head between these two heights is
// slime, whatever its color, measured from the head's joint in heights of the head. hatted: a beret or a bare head, so there is no hair to look for. tilt: how much lower the beret is on one side. neck: skin shows below a mask.
// guard: no slime from here to there along the arm, 1 being the elbow and 2 the wrist, and all bare above it up to the third number. bare: the feet or shins show, as they do in every swimsuit and yoga outfit.
const hexes=s=>s.split(' ').map(c=>'#'+c),BARE={bare:true},SLIME={
  'venusian-f0':{face:[-.12,9],is:hexes('7f856f 807f61 899079 7d7d6d 7f7b65 88876c'),not:hexes('a69a90 7c7467 7a7262 aba599 a09c90 524b41 484544')},
  'venusian-m0':{is:hexes('71785d 797756 7c7258 80714f 86825e 968f69 888065'),not:hexes('84786f a69a92 7d7265 544334 554b40 7e6651')},
  'venusian-f3':{is:hexes('8d5056 85444c 67413f'),not:hexes('3c3329 4a3d2f 5d433c')},
  'venusian-m3':{is:hexes('8f484b 804144 5c1821'),not:hexes('363028 4f4233 362b22')},
  'venusian-f14':{guard:[1.2,2.12,.78],neck:true,is:hexes('dfaa57 d69843 a46b32 9c5c1e 7d3808 fccf64 823709 f3b85e ffdf90'),not:hexes('c09e77 be9e7a c7b398 956f48 8f6c48 8c7252 f6e5c0 311508 3f291f 716532 301103')},
  'venusian-m14':{guard:[1.12,2.3,.85],face:[.25,9],is:hexes('dea519 e6b72b 9e5f0c efc221 793904 a1691c'),not:hexes('514827 322a19 54472c b8a88e 2a160a 412a1f 5b4835 80684d c2b299 b99f79 573b2c')},
  'venusian-f2':{is:hexes('b58950 aa7f45 b59368 ab7a3b a77739 c99a48 8a6428'),not:hexes('d6c1ae cfbcac cab7a5 947859')},
  'venusian-m2':{is:hexes('b58950 aa7f45 b59368 ab7a3b a77739 bfa079'),not:hexes('d6c1ae cfbcac cab7a5 947859')},
  'venusian-m4':{is:hexes('9daf81 607247 425330 6f7e5a 8da36d 354821 d4e9ae d9ecb1 a6b885'),not:hexes('e1e1d3 aeada7 73716e 334a22 1d310d 374b24 40522f')},
  'venusian-f4':BARE,'venusian-f5':{bare:true,hatted:true,is:hexes('f1887e ee9b91 763d3b 7d2b25 b7544b 611411 ef7369 f9a195 f7c0b8')},
  'venusian-m6':{is:hexes('d69d05 ae7003 fcd311 d09919 deb153 9b6f10 f4d58b'),not:hexes('c2b063 d2a647 f2eada')},
  'venusian-f8':{hatted:true,is:hexes('f3837c f27469 f7877f c1453b ce5e54 972420'),face:[-.25,.34],tilt:.38},'venusian-m8':{hatted:true}};
const pixels=new WeakMap(),done=new WeakMap();
function read(img){let p=pixels.get(img);if(!p){const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.drawImage(img,0,0,n,n);p={n,d:g.getImageData(0,0,n,n).data};pixels.set(img,p);}return p;}
const mid=a=>{a.sort((x,y)=>x-y);return a[a.length>>1];};
// A color as [red share, green share, brightness], so that two colors can be compared by how far apart they are.
const tone=c=>{const t=c[0]+c[1]+c[2]+1e-4;return[c[0]/t,c[1]/t,Math.log2(lum(...c)+.002)*.055];},far=(a,b,l)=>Math.hypot(a[0]-b[0],a[1]-b[1],l?a[2]-b[2]:0),gray=t=>Math.hypot(t[0]-.333,t[1]-.333)<.045;
// The colors in a list of tones, commonest first, each with its share of the list.
function common(list){const m=new Map();for(const t of list){const k=Math.round(t[0]*12)+'|'+Math.round(t[1]*12)+'|'+Math.round(t[2]*14);let b=m.get(k);if(!b)m.set(k,b={n:0,t:[0,0,0]});b.n++;for(let i=0;i<3;i++)b.t[i]+=t[i];}
  return[...m.values()].sort((a,b)=>b.n-a.n).map(b=>({share:b.n/list.length,t:b.t.map(v=>v/b.n)}));}
const share=(list,t,d)=>list.length?list.filter(x=>far(x,t)<d).length/list.length:0,NONE=[-9,-9,0],
// how far a color may be from the main one of a noble's clothes and still be the same cloth, with light and shade counting half: a gown has less on it that is not cloth
  ROOM={court:.14,gown:.22},off=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],(a[2]-b[2])*.5);
// All of this takes a phone a while, so for the game's own models it is worked out ahead of time: tools/dyes.mjs keeps what study() finds in packs/<origin>/<model>.dye.json.
// way() names what the answer depends on besides the model. lay() hands a mesh its answers when the model loads: {points, ways: {way: {zone, found}}}, with zone
// in steps of 1/2048 (fewer would move the edge of a sleeve by a part of a pixel): first the high bytes of all, then the low ones, as squeeze() makes them. Without a fitting answer, as for an uploaded model, study() does the work here.
const way=({solid,wear,look,slime})=>[look?LOOKS[look]||slime&&SLIME[look]?look:'game':'own',wear||'plain',solid?'solid':'colors'].concat(slime?'slime':[]).join(' '),ready=new WeakMap(),lay=(g,a)=>{if(g.attributes.position.count===a.points)ready.set(g,a.ways);};
const STEPS=2048,squeeze=zone=>{const n=zone.length,b=new Uint8Array(n*2);for(let i=0;i<n;i++){const v=Math.round((i%4===2?zone[i]+1:zone[i])*STEPS);b[i]=v>>8;b[n+i]=v&255;}return b;},
  loosen=b=>{const n=b.length/2,zone=new Float32Array(n);for(let i=0;i<n;i++)zone[i]=(b[i]*256+b[n+i])/STEPS-(i%4===2?1:0);return zone;};
// Works out, once for each mesh, which corner belongs to what, how bright each part is, and the colors of skin, hair, shirt and pants.
function study(o,map,solid,wear,known,name,slime,body){
  const under=body&&known===NOTHING;
  const g=o.geometry;if(done.has(g))return done.get(g);const had=(ready.get(g)||{})[name];
  if(had){g.setAttribute('outfit',new THREE.BufferAttribute(loosen(had.zone),4));ready.delete(g);done.set(g,had.found);return had.found;}
  const P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,U=g.attributes.uv;if(!S||!W)return null;
  // packed files hold these as whole numbers
  const full=a=>!a||!a.normalized?1:({Uint8Array:255,Uint16Array:65535,Int16Array:32767,Int8Array:127})[(a.array||a.data.array).constructor.name]||1,uS=full(U),wS=full(W);
  // 1 chest, 2 arm, 3 hips and thigh, 4 shin, 5 head, 6 hand, 7 foot, 8 hair with bones of its own
  const kind=o.skeleton.bones.map(b=>{let x=b;while(x&&x.isBone){const n=plain(x.name);if(/^(coat|jacket)/.test(n))return 2;if(/arm$/.test(n))return 2;if(SHIRT.test(n))return 1;if(/^(left|right)leg$/.test(n))return 4;if(PANTS.test(n))return 3;if(/^(hair|dangle)/.test(n))return 8;if(HEAD.test(n))return 5;if(/^(left|right)hand/.test(n))return 6;if(/^(left|right)(foot|toe)/.test(n))return 7;x=x.parent;}return 0;});
  if(!kind.includes(1)||!kind.includes(3)){done.set(g,null);return null;}
  const skirt=known===NOTHING?skirts(o,kind):null,zone=new Float32Array(P.count*4),px=map&&map.image&&U?read(map.image):null,at=i=>{let u=U.getX(i)/uS%1.0001,v=U.getY(i)/uS%1.0001;if(u<0)u++;if(v<0)v++;const k=(Math.min(px.n-1,v*px.n|0)*px.n+Math.min(px.n-1,u*px.n|0))*4;return[lin(px.d[k]/255),lin(px.d[k+1]/255),lin(px.d[k+2]/255)];};
  const get=['getX','getY','getZ','getW'],T=[[],[],[],[],[],[],[],[],[]],knee=[],part=new Uint8Array(P.count),light=new Float32Array(P.count),tones=[];let all=[];
  const cut=known===NOTHING||wear==='bib'&&known.waist==null?null:waist(o,known.waist);
  for(let i=0;i<P.count;i++){const w=[0,0,0,0,0,0,0,0,0];for(const f of get)w[kind[S[f](i)]]+=W[f](i)/wS;if(cut&&w[1]+w[3]>Math.max(w[2],w[4])){const a=w[1]+w[3],y=cut(i);w[3]=a*y;w[1]=a-w[3];}if(skirt&&skirt[i]){w[3]+=w[2];w[2]=0;}zone[i*4]=w[1]+w[2];zone[i*4+1]=w[3]+w[4];zone[i*4+2]=w[7];const k=w.indexOf(Math.max(...w));part[i]=k;if(!px)continue;
    const c=at(i),t=tone(c);light[i]=lum(...c);tones.push(t);T[k].push(t);if(w[3]>.15&&w[4]>.15)knee.push(t);if(k>0&&k<5)all.push([k,t,lum(...c),i]);}
  // a mesh that hangs from the bones of the hair, on a model of the player's own: all of it is hair
  if(known===NOTHING&&px&&part.filter(k=>k===8).length>P.count*.5){
    for(let i=0;i<P.count;i++)zone.set([0,0,0,1],i*4);g.setAttribute('outfit',new THREE.BufferAttribute(zone,4));
    const r={skin:NONE,hair:NONE,cloth:NONE,top:NONE,low:NONE,feet:null,mane:{mean:Math.max(.004,mid([...light])),skin:NONE,lock:NONE},coat:false,court:0,bib:false,mean:[.2,.2]};done.set(g,r);return r;
  }
  if(known!==NOTHING){for(let i=0;i<P.count;i++)if(zone[i*4+2]<.02&&(!known.legs&&(part[i]===3||part[i]===4)||known.chest&&part[i]===1||known.arms&&part[i]===2))zone[i*4+2]=-1;if(known.sleeve)sleeves(o,part,zone,known.sleeve);if(known.hem)hem(o,part,zone,known.hem);}
  g.setAttribute('outfit',new THREE.BufferAttribute(zone,4));
  const room=known.room||ROOM[wear]||0;let long=null,cloth=NONE,net=null,skin=NONE,hair=NONE,top=NONE,low=NONE;const legs=T[3].concat(T[4]);
  if(px&&!solid){
    // skin is on the face and, unless there are gloves, on the hands. Hair is on the head only. Neither is what the pants are made of.
    const head=common(T[5].concat(T[8])).filter(b=>b.share>.03&&!gray(b.t)&&b.t[2]>-.47&&!known.covered),onHand=b=>share(T[6],b.t,.05);
    const s=head.filter(b=>onHand(b)>.12&&share(legs,b.t,.05)<.3).sort((a,b)=>b.share*onHand(b)-a.share*onHand(a))[0]||head.find(b=>share(legs,b.t,.05)<.06);if(s)skin=s.t;
    // a body under clothes that are a mesh of their own is bare for the most part, so the hands tell its skin
    if(under){const h=common(T[6])[0];if(!h){done.set(g,null);return null;}skin=h.t;}
    const h=head.find(b=>far(b.t,skin)>.06&&share(legs,b.t,.05)<.04&&share(T[2],b.t,.05)<.12);if(h&&!under&&wear!=='tied'&&(known===NOTHING||known.mixed))hair=h.t;
    const S=net=surface(g),found={};let kept=all;for(const own of[long=wear!=='tied'&&strands(S,part.map(k=>k===8?5:k),tones,skin,known===NOTHING&&limbs(o),found),under?dressless(S,part,tones,skin,long,found,zone):bareArms(S,part,tones,skin),known===NOTHING&&!under&&bareLegs(S,part,tones,skin,found)])if(own){for(let i=0;i<P.count;i++)if(own[i])zone[i*4]=zone[i*4+1]=0;kept=kept.filter(a=>!own[a[3]]);}
    all=kept;for(const k of[1,2,3,4])T[k]=[];for(const[k,t]of all)T[k].push(t);
    // hair that was followed to its ends needs no color test, which would leave shaded cloth undyed
    if(found.sure)hair=NONE;
    if(found.cloth)cloth=found.cloth;
    // a coat that hangs over the legs, or overalls that reach the chest, go by their color
    const most=l=>common(l.filter(t=>far(t,skin)>.05&&far(t,hair)>.05))[0],a=most(T[2]),b=most(knee);
    if((wear==='coat'||wear==='bib')&&a&&b&&far(a.t,b.t,1)>.11){top=a.t;low=b.t;}
    // Court dress: only the cloth itself takes a color. A sash, a waistcoat, gold trim and medals are too far from it, and stay as they are.
    if(ROOM[wear]&&a){top=a.t;low=(most(T[3].concat(T[4]))||a).t;}
  }
  // Amid the overalls all belongs to them, whatever its color: pockets, buttons and labels.
  if(wear==='bib'&&top!==NONE&&net){
    const own=net.at.map(l=>l.some(i=>part[i]===1&&far(tones[i],top,1)-far(tones[i],low,1)>.03));
    net.at.forEach((l,a)=>{const near=net.links[a].flatMap(b=>net.links[b]);if(near.filter(b=>own[b]).length>near.length*.8)for(const i of l)if(part[i]===1&&zone[i*4]+zone[i*4+1]>0){zone[i*4]=0;zone[i*4+1]=1;}});
  }
  const L=[[],[]];for(const[k,t,l]of all){if(far(t,skin)<.05||far(t,hair)<.05)continue;let leg=k>2;if(ROOM[wear]&&top!==NONE){if(leg&&far(top,low,1)>.11&&far(t,top,1)<far(t,low,1))leg=false;if(off(t,leg?low:top)>room)continue;}if(top!==NONE){const d=far(t,top,1)-far(t,low,1);if(wear==='coat'&&k===3&&d<-.03)leg=false;if(wear==='bib'&&k===1&&d>.03)leg=true;}L[+leg].push(l);}
  const feet=px&&!(under&&share(T[7],skin,.08)>.5)?shoes(o,part,tones,light,zone,skin,solid,known):null;if(px&&!feet)for(let i=0;i<P.count;i++)zone[i*4+2]=Math.min(0,zone[i*4+2]);
  const mane=px&&known.hair!=='none'&&(!body||under)&&!(slime&&slime.hatted)?scalp(o,part,tones,light,zone,skin,long,known,solid,net,under):null,goo=px&&slime?ooze(o,part,tones,light,zone,net||surface(g),slime,mane,body):null;
  if(body&&!under)for(let i=0;i<P.count;i++)zone[i*4]=zone[i*4+1]=zone[i*4+2]=0;
  if(px&&!solid&&known!==NOTHING&&known.collar!==false)collar(o,part,tones,zone,skin,known.collar);
  const r={skin,hair,cloth,top,low,feet:body&&!under?null:feet,under:under||undefined,mane:slime?goo:mane,coat:top!==NONE&&(wear==='coat'||ROOM[wear]&&far(top,low,1)>.11),court:top!==NONE&&room||0,bib:top!==NONE&&wear==='bib',mean:L.map(a=>a.length?Math.max(.004,mid(a)):.2)};done.set(g,r);return r;
}
// Where the bones are in the resting pose, in the same measure as the corners: joint(o)('leftfoot').
function joint(o){const back=new THREE.Matrix4().copy(o.bindMatrix).invert(),m=new THREE.Matrix4();
  return n=>{const i=o.skeleton.bones.findIndex(b=>plain(b.name)===n);return i<0?null:new THREE.Vector3().setFromMatrixPosition(m.copy(o.skeleton.boneInverses[i]).invert()).applyMatrix4(back);};}
// Where the shirt ends: a level line at this height, 0 being the hips and 1 the neck. The bones alone would end it somewhere on the belly.
// The answer tells for a corner how much of it is pants. It changes slowly, so that the line stays straight across large triangles.
function waist(o,height=.12){
  const P=o.geometry.attributes.position,find=joint(o),A=find('hips'),B=find('neck'),p=new THREE.Vector3();if(!A||!B)return null;const d=B.sub(A),l=d.lengthSq();
  return i=>Math.max(0,Math.min(1,.5+(height-p.fromBufferAttribute(P,i).sub(A).dot(d)/l)*2.5));
}
// Bare arms: nothing of the shirt is on them from how far down the arm (0 is the shoulder, 1 the elbow, 2 the wrist) to how far. Skin with paint or a tattoo needs this.
function sleeves(o,part,zone,[from,to]){
  const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,find=joint(o),p=new THREE.Vector3(),q=new THREE.Vector3();
  // the bones of a coat count as arms elsewhere
  const arm=o.skeleton.bones.map(b=>/arm$/.test(plain(b.name))),held=i=>arm[I.getX(i)]*W.getX(i)+arm[I.getY(i)]*W.getY(i)+arm[I.getZ(i)]*W.getZ(i)+arm[I.getW(i)]*W.getW(i)>0;
  for(const side of['left','right']){
    const A=find(side+'arm'),B=find(side+'forearm'),C=find(side+'hand');if(!A||!B||!C)continue;const mine=A.x-find((side==='left'?'right':'left')+'arm').x,ab=B.clone().sub(A),bc=C.clone().sub(B),mid=(A.x*2-mine)/2;
    for(let i=0;i<part.length;i++){if(part[i]!==2||!held(i))continue;p.fromBufferAttribute(P,i);if((p.x-mid)*mine<0)continue;
      const u=q.copy(p).sub(B).dot(bc)/bc.lengthSq(),t=u>0?1+u:Math.min(1,q.copy(p).sub(A).dot(ab)/ab.lengthSq()),on=Math.min(1,Math.max(0,.5+(from-t)*3)+Math.max(0,.5+(t-to)*3));zone[i*4]*=on;}
  }
}
// Below this far down the thigh (1 is the knee) all is pants, whatever its color and even if the bones of a coat move it.
// These get a 2 for pants, which the coat's color test leaves alone.
function hem(o,part,zone,from){
  const P=o.geometry.attributes.position,find=joint(o),A=find('leftupleg'),B=find('leftleg'),p=new THREE.Vector3();if(!A||!B)return;const d=B.clone().sub(A),l=d.lengthSq();
  for(let i=0;i<part.length;i++)if(part[i]>1&&part[i]<5&&zone[i*4+2]<.4&&p.fromBufferAttribute(P,i).sub(A).dot(d)/l>from){zone[i*4]=0;zone[i*4+1]=2;}
}
// A collar moves with the neck, so the bones leave it out of the shirt. It is what has the color of the chest or shoulders, low on the neck and behind the chin.
function collar(o,part,tones,zone,skin,high=.3){
  const P=o.geometry.attributes.position,find=joint(o),A=find('head'),N=find('neck'),F=find('leftfoot'),G=find('lefttoebase');if(!A||!N||!F||!G)return;
  const up=A.clone().sub(N),h=up.length();up.divideScalar(h);const front=G.sub(F);front.addScaledVector(up,-front.dot(up)).normalize();
  const cloth=common(tones.filter((t,i)=>(part[i]===1||part[i]===2)&&zone[i*4]>.5&&far(t,skin)>.05)).filter(b=>b.share>.05).slice(0,8),p=new THREE.Vector3();
  for(let i=0;i<part.length;i++)if(part[i]===5&&!zone[i*4+3]&&far(tones[i],skin)>.05&&p.fromBufferAttribute(P,i).sub(A).dot(up)<h*high&&p.dot(front)<h*.4&&cloth.some(b=>far(tones[i],b.t,1)<.05)){zone[i*4]=1;zone[i*4+1]=0;}
}
// Marks the shoes in the third number of each corner. A boot goes up the shin as far as its color does, and ends there in a straight line.
// The answer is how bright they are, and the color of skin to keep if toes show. null: bare feet.
function shoes(o,part,tones,light,zone,skin,solid,L){
  const boot=L.boot,game=L!==NOTHING;const foot=[],lit=[],n=part.length,P=o.geometry.attributes.position,find=joint(o);for(let i=0;i<n;i++)if(part[i]===7){foot.push(tones[i]);lit.push(light[i]);}if(!foot.length)return null;
  const bare=t=>(!game||L.toes)&&far(t,skin)<.05,shown=share(foot,skin,.05),most=game?!L.toes:shown>.25;if(!game&&most&&foot.filter(t=>far(t,skin,1)<.05).length>foot.length*.5)return null;
  const kinds=common(foot.filter(t=>most||!bare(t))).filter(b=>b.share>.08).slice(0,6),up=new Float32Array(n).fill(-1),p=new THREE.Vector3(),thigh=common(tones.filter((t,i)=>part[i]===3)).filter(b=>b.share>.08).slice(0,6);
  for(const side of['left','right']){
    const K=find(side+'leg'),A=find(side+'foot');if(!K||!A)continue;const d=K.clone().sub(A),l=d.lengthSq();
    const other=find((side==='left'?'right':'left')+'foot');for(let i=0;i<n;i++)if(part[i]===4||part[i]===7){p.fromBufferAttribute(P,i);if(!other||p.distanceToSquared(A.clone().addScaledVector(d,along(p,A,d)))<=p.distanceToSquared(other.clone().addScaledVector(d,along(p,other,d))))up[i]=p.sub(A).dot(d)/l;}
  }
  const N=20,yes=new Float32Array(N),all=new Float32Array(N);let top=0,miss=0;
  if(!solid&&boot==null)for(let i=0;i<n;i++){const k=Math.floor(up[i]*N);if(part[i]!==4||k<0||k>=N)continue;const near=l=>Math.min(1,...l.map(b=>far(tones[i],b.t,1))),a=near(kinds);all[k]++;if(a<.06&&a<near(thigh)-.01)yes[k]++;}
  for(let k=0;k<N&&miss<2;k++)if(all[k]&&yes[k]>all[k]*.5){top=(k+1)/N;miss=0;}else if(all[k])miss++;
  if(boot)top=boot;if(top>.12)for(let i=0;i<n;i++)if(part[i]===4||part[i]===7)zone[i*4+2]=Math.max(Math.min(0,zone[i*4+2]),Math.min(1,.5+(top-up[i])*4));
  return{mean:Math.max(.004,mid(lit)),skin:most?NONE:skin,top};
}
// Marks the hair in the fourth number of each corner, by where it is on the head and by its color, and all that hangs from it (long). L is the look's entry in LOOKS.
function scalp(o,part,tones,light,zone,skin,long,L,solid,S,under){
  const n=part.length,P=o.geometry.attributes.position,on=new Uint8Array(n),byPlace=L.hair==='place',find=joint(o),A=find('head'),B=find('headtopend'),F=find('leftfoot'),G=find('lefttoebase'),H=find('hips');
  // many models have no bone at the top of the head
  if(!A||!B&&(L!==NOTHING||!H)||!F||!G)return null;const up=B?B.clone().sub(A):A.clone().sub(H).multiplyScalar(.3);let h=up.length();up.divideScalar(h);const front=G.clone().sub(F);front.addScaledVector(up,-front.dot(up)).normalize();
  // for each corner the distance to the front, the height above the head's joint and the distance to the side, as shares of the height of the head
  const side=new THREE.Vector3().crossVectors(up,front),p=new THREE.Vector3(),spot=i=>{p.fromBufferAttribute(P,i).sub(A);return[p.dot(front)/h,p.dot(up)/h,Math.abs(p.dot(side))/h];};
  let line=L.line;if(!line){const y=[];for(let i=0;i<n;i++)if(part[i]===5)y.push(spot(i)[1]);if(!y.length)return null;y.sort((a,b)=>a-b);h*=Math.max(.3,y[y.length*.96|0]);line=[[.7,.74],[.45,.66],[.25,.35],[.1,-.3]];}
  // the height of the hairline at this distance to the front
  const edge=z=>{if(z>=line[0][0])return line[0][1];for(let k=1;k<line.length;k++)if(z>=line[k][0]){const[a,b]=line[k],[c,d]=line[k-1];return b+(d-b)*(z-a)/(c-a);}return-1;};
  // where no hair is, whatever the color
  const never=([z,y,x])=>L.low&&z>-.3&&y<L.low||L.ears&&x>L.ears&&y<(L.tips||.45)&&z>(L.lobe??-.15)||L.nape&&z>-.5&&y<L.nape||L.mask&&z>-.02&&y<L.mask;
  // how far from the hairline, more than 0 on the side of the hair
  const off=([z,y,x])=>{let d=9;for(let k=1;k<line.length;k++){const[a,b]=line[k-1],[c,e]=line[k],u=c-a,v=e-b,t=Math.max(0,Math.min(1,((z-a)*u+(y-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(z-a-u*t,y-b-v*t));}d=y>edge(z)?d:-d;return L.wide?Math.max(d,x-L.wide):d;};
  const hairy=new Uint8Array(n),crown=[],ends=[];for(let i=0;i<n;i++){const[z,y,x]=spot(i);if(part[i]===5){if(y>edge(z)||L.wide&&x>L.wide){hairy[i]=1;crown.push(i);}}
    else if(byPlace&&part[i]<4&&(L.back?z<L.back:L.long&&part[i]===1&&z<0&&y>-2&&x<(L.span||9)&&(long&&long[i]||far(tones[i],skin)<.05)))on[i]=1;else if(L.front&&(part[i]===1||part[i]===2)&&y>-1)ends.push(i);}
  // A collar moves with the neck, and the ring of a Saturnian with the head. Both are told by their color: the first is that of the chest, not of the crown.
  const ref=hex=>{const c=new THREE.Color(hex).convertSRGBToLinear();return[{t:tone([c.r,c.g,c.b])}];},near=(t,l)=>l.reduce((m,b)=>Math.min(m,far(t,b.t,1)),9),high=crown.map(i=>spot(i)[1]).reduce((m,y)=>Math.max(m,y),0)*.45;
  const top=crown.filter(i=>spot(i)[1]>high&&(!L.not||near(tones[i],ref(L.not))>.05)&&(byPlace||far(tones[i],skin,1)>.04)&&!(L.vivid&&Math.hypot(tones[i][0]-.333,tones[i][1]-.333)<.07)),kinds=L.tone?ref(L.tone):common(top.map(i=>tones[i])).filter(b=>b.share>.03).slice(0,12);
  if(!kinds.length||!L.line&&top.length<crown.length*.2)return null;
  const chest=common(tones.filter((t,i)=>part[i]===1&&!on[i]&&far(t,skin)>.05)).filter(b=>b.share>.06&&near(b.t,kinds)>.03).slice(0,6),ring=L.not?ref(L.not):[],black=kinds.some(b=>b.t[2]<-.33);
  for(const i of crown){
    const t=tones[i],[z,y,x]=spot(i);if(never([z,y,x]))continue;if(L.sure){on[i]=1;continue;}const a=black&&t[2]<-.33?0:near(t,kinds);if(near(t,ring)<.05||y<high&&near(t,chest)<a)continue;
    if(solid||(L.tone?a<.07:byPlace?a<.12:a<.09&&a<far(t,skin,1)))on[i]=1;
  }
  for(const i of ends){const a=near(tones[i],kinds);if(a<.03&&a<far(tones[i],skin,1)-.015&&a<near(tones[i],chest))on[i]=1;}
  if(L.tone&&L.long)for(let i=0;i<n;i++){if(part[i]<3&&near(tones[i],kinds)<.05)on[i]=1;}
  else if(!byPlace&&!L.tone&&long&&L.long!==false)for(let i=0;i<n;i++)if(long[i]&&part[i]!==5)on[i]=1;
  // locks over the face, but not the eyes and brows, which may have the color of the hair too. Those are not joined to the locks.
  // Eyes are halfway between the chin and the crown.
  // The feet may point elsewhere than the face, so ahead is here where the skin of the head is.
  let level=9;const ahead=new THREE.Vector3(),aside=new THREE.Vector3(),look=i=>{p.fromBufferAttribute(P,i).sub(A);return[p.dot(ahead)/h,p.dot(up)/h,Math.abs(p.dot(aside))/h];};
  if(under){const m=[],bare=[];for(let i=0;i<n;i++)if(part[i]===5){const y=spot(i)[1];if(far(tones[i],skin)<.07&&y>0&&y<.8)bare.push(i);}
    for(const i of bare)ahead.add(p.fromBufferAttribute(P,i).sub(A));ahead.addScaledVector(up,-ahead.dot(up)).normalize();aside.crossVectors(up,ahead);
    for(let i=0;i<n;i++)if(part[i]===5&&far(tones[i],skin)<.07){const a=look(i);if(a[2]<.1&&a[1]<.8)m.push(a);}const tip=m.reduce((v,a)=>Math.max(v,a[0]),-9);level=(1.1+m.reduce((v,a)=>a[0]>tip-.25?Math.min(v,a[1]):v,1))/2;}
  const eyes=([z,y,x])=>z>.25&&x<.4&&y>level-.28&&y<level+.22;
  if(under&&S){
    if(long){const seen=new Uint8Array(S.at.length),head=part.filter(k=>k===5).length;for(let a=0;a<seen.length;a++)if(!seen[a]&&long[S.at[a][0]]){const all=piece(S,a,seen,b=>long[S.at[b][0]]).flatMap(b=>S.at[b]).filter(i=>part[i]===5);if(all.length>head*.05)for(const i of all)on[i]=1;}}
    const is=S.at.map(l=>l.some(i=>on[i]&&part[i]===5)),face=S.at.map(l=>eyes(look(l[0]))),seen=new Uint8Array(is.length),off=l=>{for(const a of l)if(face[a]){is[a]=false;for(const i of S.at[a])on[i]=0;}};
    // an eye may touch a lock by a thin bridge, such as the lashes
    for(let k=0;k<2;k++)off(S.at.map((l,a)=>a).filter(a=>is[a]&&face[a]&&S.links[a].filter(b=>is[b]).length<S.links[a].length*.7));
    for(let a=0;a<is.length;a++)if(is[a]&&!seen[a]){const l=piece(S,a,seen,b=>is[b]);if(l.length<S.at.length*.02)off(l);}
  }
  // single corners that were missed amid the hair
  if(!byPlace&&S)for(const l of S.at.map((l,a)=>!l.every(i=>on[i])&&hairy[l[0]]&&(l.some(i=>on[i])||far(tones[l[0]],skin,1)>.03)&&S.links[a].filter(b=>S.at[b].some(i=>on[i])).length>S.links[a].length*.5?l:[]))for(const i of l)on[i]=1;
  const lit=[],own=[];for(let i=0;i<n;i++){if(part[i]===8)on[i]=1;if(on[i]){zone[i*4+3]=byPlace&&part[i]===5?Math.min(1,.5+off(spot(i))*4):1;lit.push(light[i]);own.push(tones[i]);}}
  if(lit.length<n*.004)return null;
  // The marks fade out over the hairline of the table, so that it is a smooth line across large triangles.
  if(byPlace)for(let i=0;i<n;i++)if(part[i]===5&&!on[i]&&!hairy[i]){const a=spot(i);if(!never(a))zone[i*4+3]=Math.max(0,.5+off(a)*4);}
  // Where the hair has another color than the face, each point of the picture is told by which of the two it is nearer to, and the marks reach a little over the edge.
  const face=[];for(let i=0;i<n;i++)if(part[i]===5&&!on[i]){const[z,y,x]=spot(i),e=edge(z);if(z>.12&&x<(L.wide||.3)&&y<e-.05&&y>e-.45&&!(y<L.mask))face.push(tones[i]);}
  const f=common(face)[0],middle=[0,1,2].map(k=>mid(own.map(t=>t[k])));
  if(S&&!solid&&!byPlace&&!L.tone&&!L.plain&&f&&far(f.t,middle)>.1){
    let rim=S.at.map(l=>l.some(i=>on[i]));for(let k=0;k<3;k++)rim=rim.map((v,a)=>v||S.links[a].some(b=>rim[b]));
    S.at.forEach((l,a)=>{if(rim[a]&&!never(spot(l[0])))for(const i of l)if((on[i]||!eyes(look(i))||S.links[a].some(b=>S.at[b].some(i=>on[i])))&&(part[i]===5||part[i]===8||on[i]||L!==NOTHING&&L.long!==false&&far(tones[i],middle,1)<.07))zone[i*4+3]=1;});
    return{mean:Math.max(.004,mid(lit)),skin:f.t,lock:middle};
  }
  return{mean:Math.max(.004,mid(lit)),skin:L.hair||L.tone?NONE:skin,lock:NONE};
}
// Marks the slime of a Venusian in the fourth number of each corner: the hair that is marked there already (mane) and all bare skin. Skin is found by its color, over the surface
// from the head, the forearms and bare feet, so that a pouch or a patch of the same color elsewhere is left out. whole: a mesh that is only the body, without clothes.
function ooze(o,part,tones,light,zone,S,L,mane,whole){
  const ref=hex=>{const c=new THREE.Color(hex).convertSRGBToLinear();return tone([c.r,c.g,c.b]);},limb=limbs(o),n=part.length,hair=[],lit=[];
  const kinds=common(tones.filter((t,i)=>(part[i]===5||part[i]===6)&&!gray(t)&&!(mane&&zone[i*4+3]>.5))),main=L.is?ref(L.is[0]):kinds.length?kinds[0].t:null;if(!main)return null;
  // the paler the slime, the closer a color has to be to it, or gray and white cloth would count
  const room=Math.min(1,Math.hypot(main[0]-.333,main[1]-.333)/.17),is=L.is?L.is.map(ref):kinds.map(b=>b.t).filter(t=>far(t,main)<.13),not=(L.not||[]).map(ref);
  const near=(t,l)=>l.reduce((m,b)=>Math.min(m,Math.hypot(t[0]-b[0],t[1]-b[1],(t[2]-b[2])*.5)),9),like=i=>whole?!gray(tones[i])||room<1:is.some(b=>far(tones[i],b)<.075*room)&&near(tones[i],is)<=near(tones[i],not);
  const A=joint(o)('head'),B=joint(o)('headtopend'),p=new THREE.Vector3(),up=A&&B?B.clone().sub(A):null,high=i=>p.fromBufferAttribute(o.geometry.attributes.position,i).sub(A).dot(up)/up.lengthSq();
  // under an arm guard or a glove there is no slime: guarded() tells how much of a corner is outside of it, along the arm as in sleeves()
  const cover=L.guard?['left','right'].map(s=>{const[a,b,c]=['arm','forearm','hand'].map(k=>joint(o)(s+k));return{a,b,ab:b.clone().sub(a),bc:c.clone().sub(b)};}):[],down=i=>{
    p.fromBufferAttribute(o.geometry.attributes.position,i);const k=(p.x-cover[0].a.x)**2<(p.x-cover[1].a.x)**2?cover[0]:cover[1],u=p.clone().sub(k.b).dot(k.bc)/k.bc.lengthSq(),t=u>0?1+u:Math.min(1,p.clone().sub(k.a).dot(k.ab)/k.ab.lengthSq());return t;},
    guarded=i=>{if(!cover.length||part[i]!==2&&part[i]!==6)return 1;const t=down(i);return Math.min(1,Math.max(0,.5+(L.guard[0]-t)*14)+Math.max(0,.5+(t-L.guard[1])*8));};
  const face=i=>L.face&&up&&part[i]===5&&high(i)>L.face[0]&&high(i)+(L.tilt?p.x/up.length()*-L.tilt:0)<L.face[1],skinny=i=>part[i]===5&&L.face&&L.hatted?face(i):face(i)||like(i)||cover.length>0&&(part[i]===2||part[i]===6)&&down(i)>L.guard[2]&&down(i)<L.guard[0];
  const hairy=new Uint8Array(n);if(mane)for(let i=0;i<n;i++)if(zone[i*4+3]>.5){hairy[i]=1;hair.push(tones[i]);}
  const on=walk(S,i=>skinny(i)&&(L.neck&&part[i]===1&&high(i)>-1||whole||part[i]===5||part[i]===6||part[i]===8||limb[i]===2||L.bare&&(part[i]===7||part[i]===4)),skinny);
  // One corner further: a triangle at the edge of a sleeve is part skin, and there each point of the picture is told by its color.
  S.at.forEach((l,a)=>{const k=on[l[0]]?1:S.links[a].some(b=>on[S.at[b][0]])?.7:0;for(const i of l)zone[i*4+3]=Math.min(Math.max(zone[i*4+3],k),guarded(i));});
  for(let i=0;i<n;i++)if(on[i]&&!hairy[i])lit.push(light[i]);if(lit.length<n*.004)return null;
  const middle=[0,1,2].map(k=>hair.length?mid(hair.map(t=>t[k])):-9);
  return{mean:Math.max(.004,mid(lit)),skin:main,lock:hair.length?middle:NONE,room};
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
// The corners that hang from the bones of a coat but are a skirt, because their piece of the mesh has nothing on the chest or arms. null: there are none.
function skirts(o,kind){
  const coat=o.skeleton.bones.map(b=>{for(let x=b;x&&x.isBone;x=x.parent)if(/^coat/.test(plain(x.name)))return true;return false;});if(!coat.includes(true))return null;
  const I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,S=surface(o.geometry),get=['getX','getY','getZ','getW'],out=new Uint8Array(S.n),seen=new Uint8Array(S.at.length);let any=false;
  const main=i=>{let most=0,k=0;for(const f of get){const w=W[f](i);if(w>most){most=w;k=I[f](i);}}return k;};
  for(let a=0;a<seen.length;a++)if(!seen[a]){
    const all=piece(S,a,seen).flatMap(b=>S.at[b]),bones=all.map(main);if(!bones.some(k=>coat[k])||bones.filter(k=>!coat[k]&&(kind[k]===1||kind[k]===2)).length>all.length*.02)continue;
    any=true;for(const i of all)out[i]=1;
  }
  return any?out:null;
}
// All places joined to place a, through those that on() lets by.
function piece(S,a,seen,on){const l=[a];seen[a]=1;for(let k=0;k<l.length;k++)for(const b of S.links[l[k]])if(!seen[b]&&(!on||on(b))){seen[b]=1;l.push(b);}return l;}
// A body that has clothes of its own as well as those in other meshes: marks all corners but these clothes and what is next to them.
// Clothes have another color than the skin, over a stretch that is too large for a shadow or a jewel.
function dressless(S,own,tones,skin,long,found,zone){
  const body=own.filter(k=>k>0&&k<5).length,out=new Uint8Array(S.n).fill(1),is=S.at.map(l=>l.some(i=>own[i]>0&&own[i]<5&&!(long&&long[i])&&far(tones[i],skin)>.09)),seen=new Uint8Array(is.length),worn=[];
  for(let a=0;a<is.length;a++)if(is[a]&&!seen[a]){const l=piece(S,a,seen,b=>is[b]),all=l.flatMap(b=>S.at[b]);if(all.length<body*.03)continue;worn.push(...l);
    // a garment that is not joined to another is all shirt or all pants, whatever bones move it
    const low=all.filter(i=>own[i]===3||own[i]===4).length>all.length*.5;for(const b of l)for(const c of[b,...S.links[b]])for(const i of S.at[c]){const v=zone[i*4]+zone[i*4+1];zone[i*4]=low?0:v;zone[i*4+1]=low?v:0;}}
  const cloth=common(worn.flatMap(a=>S.at[a].map(i=>tones[i])))[0];if(!cloth)return out;found.cloth=cloth.t;
  for(const a of worn)for(const b of[a,...S.links[a]])for(const i of S.at[b])if(!(long&&long[i]))out[i]=0;
  return out;
}
// Bare legs in the same way, up from the shins, so that a shadow between them is not taken for trousers.
function bareLegs(S,own,tones,skin,found){
  const shin=[],hip=[];for(let i=0;i<S.n;i++)(own[i]===4?shin:own[i]===3?hip:[]).push(tones[i]);if(skin===NONE||share(shin,skin,.05)<.3)return null;
  const cloth=common(hip.filter(t=>far(t,skin)>.1))[0],room=Math.min(.075,cloth?far(cloth.t,skin)*.4:.075);
  // the edge of a garment has a color between the two, and stays with the garment. There each point of the picture is told by the nearer of the two
  if(cloth)found.cloth=cloth.t;
  const edge=S.at.map((l,a)=>S.links[a].some(b=>far(tones[S.at[b][0]],skin)>.1)),out=walk(S,i=>own[i]===4&&far(tones[i],skin)<.05,i=>(own[i]===3||own[i]===4||own[i]===7)&&far(tones[i],skin)<room);
  for(let i=0;i<S.n;i++)if(edge[S.spot[i]])out[i]=0;return out;
}
// 2 for each corner that a forearm moves most, 1 for one that a leg does. Long hair may move with the shoulders, the upper arms and the hips, but sleeves and trousers move with these.
function limbs(o){
  const I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,limb=o.skeleton.bones.map(b=>{const n=plain(b.name);return/^(left|right)forearm$/.test(n)?2:/^(left|right)(upleg|leg)$/.test(n)?1:0;}),out=new Uint8Array(I.count),get=['getX','getY','getZ','getW'];
  for(let i=0;i<I.count;i++){let most=0,k=0;for(const f of get){const w=W[f](i);if(w>most){most=w;k=I[f](i);}}out[i]=limb[k];}
  return out;
}
// Locks that are pieces of their own, not joined to the hair on the head. A piece is hair if most of it has that color and none of it is on a limb.
function loose(S,on,own,tones,limb,like){
  const seen=new Uint8Array(S.at.length);
  for(let a=0;a<seen.length;a++)if(!seen[a]){
    const all=piece(S,a,seen).flatMap(b=>S.at[b]);if(!all.some(i=>on[i]||limb[i]||own[i]>4)&&all.filter(i=>like(tones[i])).length>all.length*.5)for(const i of all)on[i]=1;
  }
  return on;
}
// Gives each place on the body what most places around it have, three times, so that a bright strand or a dark fold does not stand alone.
function even(S,on,own){
  let v=S.at.map(l=>on[l[0]]);for(let k=0;k<3;k++)v=v.map((a,i)=>{if(own[S.at[i][0]]===5)return a;const l=S.links[i];let c=0;for(const b of l)c+=v[b];return c>l.length*.5?1:c<l.length*.5?0:a;});
  const out=new Uint8Array(S.n);for(let i=0;i<S.n;i++)out[i]=v[S.spot[i]];return out;
}
// Hair that hangs over the shoulders is moved by the chest and arm bones, so bones alone would dye it. It is found by walking over the surface
// from the hair on the head, as long as the color stays that of the hair. If nearly all of the chest and arms is reached that way,
// it was a hood or a helmet in the color of the suit, and nothing is held back.
// Hair down to the hips puts its color on them too. So where that color looked like cloth, it is hair after all if the walk hardly comes to the limbs (see limbs()) and the forearms are bare.
function strands(S,own,tones,skin,limb,found={}){
  const{n}=S;
  const body=[],head=[],arms=[];for(let i=0;i<n;i++){if(own[i]===5)head.push(tones[i]);else if(own[i]===3||own[i]===4)body.push(tones[i]);else if(own[i]===2)arms.push(tones[i]);}
  // a color that the legs wear as well, or the sleeves while there is little of it on the head, is cloth
  const cloth=b=>{const l=share(body,b.t,.05),a=share(arms,b.t,.05);return l>.2||a>.2&&(l>.1||b.share<.1);};
  const kinds=common(head.filter(t=>far(t,skin)>.06)).filter(b=>b.share>.04),hair=kinds.filter(b=>!cloth(b)).slice(0,14);
  const from=(kinds,cloth)=>{const like=i=>far(tones[i],skin)>.05&&kinds.some(b=>far(tones[i],b.t,1)<.06)&&!(cloth&&own[i]!==5&&far(tones[i],cloth,1)<far(tones[i],kinds[0].t,1));return walk(S,i=>own[i]===5&&like(i),i=>own[i]!==6&&like(i));};
  if(limb&&hair.length<kinds.length){
    const all=kinds.slice(0,14);let out=from(all),got=0,most=0;for(let i=0;i<n;i++)if(limb[i]){most++;got+=out[i];}
    if(got<most*.1&&share(tones.filter((t,i)=>limb[i]===2),skin,.075)>.5){
      // clothes that the hair touches and that are nearly its color: what the walk left out tells theirs, and the second walk stops where that is nearer
      const rest=common(tones.filter((t,i)=>!out[i]&&own[i]<4&&own[i]>0&&far(t,skin)>.1)).find(b=>b.share>.03&&far(b.t,all[0].t,1)>.035);
      found.sure=true;return even(S,loose(S,rest?from(all,rest.t):out,own,tones,limb,t=>far(t,skin)>.05&&all.some(b=>far(t,b.t,1)<.06)&&!(rest&&far(t,rest.t,1)<far(t,all[0].t,1))),own);
    }
  }
  if(!hair.length)return null;const out=from(hair);
  let got=0,all=0;for(let i=0;i<n;i++){if(own[i]===1||own[i]===2){all++;got+=out[i];}}
  return got>all*.9?null:out;
}
// A mesh without a picture may be more of the skin of that body, which then keeps its color.
function skinny(o,m,body){
  const C=o.geometry.attributes.color,Z=o.geometry.attributes.outfit,I=study(body,[].concat(body.material).pop().map,false,'',NOTHING,'',null,true);if(!I)return;
  for(let i=0;i<Z.count;i++)if(far(tone(C?[C.getX(i)*m.color.r,C.getY(i)*m.color.g,C.getZ(i)*m.color.b]:m.color.toArray()),I.skin)<.09)Z.setXYZW(i,0,0,0,0);
}
// Prepares a figure. The answer's set({slime, hair, shirt, pants, shoes}) changes the colors at once; '' brings back the model's own, and has tells which of them
// this model has. null: this model has no known body parts.
// lift: how much the game brightens this figure afterwards (see brighten). The dye is made darker to match. solid: a model of one color, such as a Holo.
// wear: 'coat' for a coat that hangs over the legs, 'bib' for overalls that reach up the chest. Those are told apart by color as well.
// 'court' and 'gown' for the nobles: only the main color of the jacket or gown and of the trousers changes, and the tails of a jacket go with the jacket.
// 'tied' for hair that never hangs over the clothes, so that clothes in the color of the hair are dyed too.
// look: the name in LOOKS of a figure that comes with the game.
// slime: a Venusian of the game, who has no hair but a body of slime. Its color is glossy.
function dress(root,{lift,solid,wear,look,slime}={}){
  const L=look?LOOKS[look]||{}:NOTHING,name=way({solid,wear,look,slime}),wet=slime?SLIME[look]||(/1[5-9]$|2\d$/.test(look)?BARE:{}):null;
  const U={shirt:{value:new THREE.Color()},pants:{value:new THREE.Color()},shoes:{value:new THREE.Color()},hair:{value:new THREE.Color()},use:{value:new THREE.Vector4()}},has={slime:false,hair:false,shirt:true,pants:true,shoes:false},used=new Map();let any=false;
  // Where the clothes are a mesh of their own, the one with the head is the body under them. It keeps its colors, but on a player's own model it may have the hair and more clothes.
  const parts=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;const S=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight,n=[0,0,0];if(!S||!W)return;const part=o.skeleton.bones.map(b=>{const k=plain(b.name);return HEAD.test(k)&&k!=='neck'?1:SHIRT.test(k)||PANTS.test(k)?2:0;});for(let i=0;i<S.count;i++)n[part[S.getX(i)]]++;parts.push({o,head:n[1],worn:n[2]});});
  const most=Math.max(0,...parts.map(p=>p.head)),under=parts.filter(p=>p.head===most&&most>200&&parts.some(q=>q!==p&&q.head<most*.1&&q.worn>p.worn*.4)).map(p=>p.o);
  root.traverse(o=>{const body=under.includes(o);if(!o.isSkinnedMesh||body&&!wet&&L!==NOTHING)return;const mats=[].concat(o.material);let m=mats[mats.length-1];if(!m.isMeshStandardMaterial)return;const I=study(o,m.map,solid,wear,L,name,wet,body);if(!I)return;if(!m.map&&L===NOTHING&&under.length&&!body)skinny(o,m,under[0]);any=true;if(I.mane)has[wet?'slime':'hair']=true;if(I.feet)has.shoes=true;const feet=I.feet||{mean:.2,skin:NONE},mane=I.mane||{mean:.2,skin:NONE,lock:NONE};
    // a material that two meshes share is copied for the second, because each mesh has its own colors to look for
    const was=used.get(m),base=was?was.base:m.onBeforeCompile,key=was?was.key:m.customProgramCacheKey();if(was){m=m.clone();if(Array.isArray(o.material))o.material=[...mats.slice(0,-1),m];else o.material=m;}else used.set(m,{base,key});
    m.customProgramCacheKey=()=>key+(wet?'slime':'outfit');
    m.onBeforeCompile=s=>{base(s);Object.assign(s.uniforms,{ofShirt:U.shirt,ofPants:U.pants,ofShoes:U.shoes,ofMane:U.hair,ofToes:{value:new THREE.Vector3(...feet.skin)},ofBrow:{value:new THREE.Vector3(...mane.skin)},ofLock:{value:new THREE.Vector3(...mane.lock)},ofMean2:{value:new THREE.Vector2(feet.mean,mane.mean)},ofUse:U.use,ofSkin:{value:new THREE.Vector3(...I.skin)},ofHair:{value:new THREE.Vector3(...I.hair)},ofCloth:{value:new THREE.Vector3(...I.cloth)},ofUnder:{value:I.under?1:0},ofTop:{value:new THREE.Vector3(...I.top)},ofLow:{value:new THREE.Vector3(...I.low)},ofRoom:{value:mane.room||1},ofBib:{value:I.bib?1:0},ofCourt:{value:I.court},ofCoat:{value:I.coat?1:0},ofMean:{value:new THREE.Vector2(...I.mean)}});
      if(wet)s.defines=Object.assign(s.defines||{},{OF_SLIME:''});
      s.vertexShader='attribute vec4 outfit;varying vec4 vOutfit;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvOutfit=outfit;');
      s.fragmentShader='varying vec4 vOutfit;uniform vec3 ofShirt,ofPants,ofShoes,ofMane;uniform vec3 ofSkin,ofHair,ofCloth,ofTop,ofLow,ofToes,ofBrow,ofLock;uniform vec4 ofUse;uniform vec2 ofMean,ofMean2;uniform float ofUnder,ofRoom,ofBib,ofCoat,ofCourt;\nfloat ofWet=0.;\nvec3 ofDye(vec3 dye,float l,float mean){float k=l/mean;k=k<1.?pow(k,.75):1.+(1.-exp(-(k-1.)*.6))*1.1;vec3 c=dye*k;return c+max(0.,k-1.)*.05;}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{float ofL=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),ofT=diffuseColor.r+diffuseColor.g+diffuseColor.b+.0001;
vec3 ofC=vec3(diffuseColor.rg/ofT,log2(ofL+.002)*.055);
float ofBare=max(1.-smoothstep(.04,.065,distance(ofC.xy,ofSkin.xy)),1.-smoothstep(.04,.065,distance(ofC.xy,ofHair.xy)));ofBare*=smoothstep(.0015,.005,ofL)*(1.-smoothstep(.1,.4,-vOutfit.z));
if(ofCloth.x>-1.&&(ofUnder>.5||vOutfit.y>vOutfit.x)){float d=distance(ofC.xy,ofSkin.xy);ofBare=max(ofBare,(1.-smoothstep(-.015,.015,d-distance(ofC.xy,ofCloth.xy)))*(1.-smoothstep(.1,.13,d)));}
float ofA=vOutfit.x+vOutfit.y,ofOn=smoothstep(.45,.6,ofA)*(1.-ofBare),ofP=smoothstep(.485,.515,vOutfit.y/max(ofA,.001));
if(ofTop.x>-1.){float d=distance(ofC,ofTop)-distance(ofC,ofLow);ofP=mix(ofP,0.,ofCoat*(1.-smoothstep(1.2,1.7,vOutfit.y))*(1.-smoothstep(-.05,-.01,d)));ofP=mix(ofP,1.,ofBib*smoothstep(.01,.05,d));if(ofCourt>0.)ofOn*=1.-smoothstep(ofCourt,ofCourt+.05,length((ofC-mix(ofTop,ofLow,ofP))*vec3(1.,1.,.5)));}
if(ofUnder>.5&&ofCloth.x>-1.)ofOn*=1.-smoothstep(.09,.115,length((ofC-ofCloth)*vec3(1.,1.,.5)));
float ofS=smoothstep(.45,.55,vOutfit.z),ofM=smoothstep(.4,.6,vOutfit.w);
#ifdef OF_SLIME
float ofD=distance(ofC.xy,ofBrow.xy),ofE=distance(ofC.xy,ofLock.xy),ofDull=ofMean2.y;if(ofLock.x>-1.){ofDull=mix(ofDull,exp2(ofLock.z/.055),smoothstep(-.12,.12,ofD-ofE));ofD=min(ofD,ofE);}
ofM*=max(1.-smoothstep(.09*ofRoom,.13*ofRoom,ofD),smoothstep(.8,.95,vOutfit.w));ofWet=ofM*ofUse.w;
#else
if(ofLock.x>-1.)ofM*=smoothstep(-.012,.012,distance(ofC,ofBrow)-distance(ofC,ofLock));else ofM*=smoothstep(.015,.03,distance(ofC,ofBrow));
#endif
ofOn*=(1.-ofS)*(1.-ofM);ofS*=smoothstep(.04,.065,distance(ofC.xy,ofToes.xy));
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofShirt,ofL,ofMean.x),ofOn*(1.-ofP)*ofUse.x);
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofPants,ofL,ofMean.y),ofOn*ofP*ofUse.y);
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofShoes,ofL,ofMean2.x),ofS*ofUse.z);

#ifdef OF_SLIME
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofMane,ofL,ofDull),ofWet);
#else
diffuseColor.rgb=mix(diffuseColor.rgb,ofDye(ofMane,ofL,ofMean2.y),ofM*ofUse.w);
#endif
}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.22,ofWet);`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#ifdef OF_SLIME
{vec3 ofN=geometry.normal,ofV=geometry.viewDir,ofR=reflect(-ofV,ofN);float ofRim=pow(1.-clamp(dot(ofN,ofV),0.,1.),3.);
vec3 ofLit=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
reflectedLight.indirectSpecular+=ofWet*(ofLit*ofRim*1.2+dot(ofLit,vec3(.333))*.6*smoothstep(.55,.95,ofR.y));}
#endif`);};m.needsUpdate=true;});
  if(!any)return null;
  return{has,set(o){for(const[k,i]of[['shirt','x'],['pants','y'],['shoes','z'],[wet?'slime':'hair','w']]){const c=o&&/^#[0-9a-f]{6}$/i.test(o[k]||'')?o[k]:'';U.use.value[i]=c?1:0;if(c){const v=(U[k]||U.hair).value.set(c),e=1+((lift||1)-1)*.45;v.setRGB(Math.pow(v.r,e),Math.pow(v.g,e),Math.pow(v.b,e)).convertSRGBToLinear();}}}};
}
// The parts that take a color, and the colors that a person (h) has for them.
const PARTS=['slime','hair','shirt','pants','shoes'],colors=h=>Object.fromEntries(PARTS.map(k=>[k,h[k]]));
return{dress,PARTS,colors,way,lay,squeeze,found:g=>done.get(g)};
})();
