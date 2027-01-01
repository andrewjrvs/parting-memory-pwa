// Windows that really look out on something, and the plain things of a house, a street and a ship: doors, stairs, lockers, sinks, lamps.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- windows ----------
   The places "glass" and "pane" are windows, and so are "helm" and "bow". Where the tile behind one is a tilde, buildWorld() leaves the wall out there, and the view is the
   world outside. The walls on both sides are made thin then, or a window would look out through a tunnel. windowHoles() says which, and dresses what is left of the wall.
   "outside" on a floor says what there is to see when that is not the sky of its "view": {"sky": "abyss", "below": "#0a1a24", "passing": {"kind": "ice", "speed": 1.5}, "town": true}.
   sky: the view that it takes the sky from. below: the color of the ground or the water. passing: what goes by, up (or down, with a speed below zero): ice, snow or bubbles.
   town: a few houses and a stall with people waiting at it. */
// The planks of a rowing boat: rows of points from the bow (-z) to the flat stern, each from one edge down under the keel and up to the other.
const HULL=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true});let hullGeo=null;
function hullShape(){
  if(hullGeo)return hullGeo;const P=[],C=[],ix=[],N=14,M=9,c=new THREE.Color();
  for(let i=0;i<=N;i++){const u=i/N,w=.74*Math.pow(Math.sin(Math.min(1,u*1.55)*Math.PI/2),.75)*(u>.65?1-.28*(u-.65)/.35:1),top=.6+.28*Math.pow(1-u,3)+.05*u*u,low=.3*Math.pow(1-u,5);
    for(let j=0;j<=M;j++){const a=(j/M-.5)*2,s=Math.sign(a)*Math.pow(Math.abs(a),.7);P.push(s*w,low+(top-low)*Math.pow(Math.abs(a),2.1),-1.75+u*3.4);c.setHex(j===0||j===M?0x8a5a34:j===1||j===M-1?0x2f6a80:j%2?0xe4dfd0:0xd2ccba);C.push(c.r,c.g,c.b);}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=i*(M+1)+j;ix.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);}
  // the stern board
  const s=N*(M+1);for(let j=1;j<M;j++)ix.push(s,s+j,s+j+1);
  hullGeo=new THREE.BufferGeometry();hullGeo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));hullGeo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));hullGeo.setIndex(ix);hullGeo.computeVertexNormals();return hullGeo;
}
const WINDOWS=['glass','pane','helm','bow'];
const lookOut=()=>{const o=map&&!site&&map.data&&map.data.outside;return o&&typeof o==='object'?o:{};},skyNow=id=>VIEWS[lookOut().sky]?lookOut().sky:id;
function windowsHere(){
  const l=[];if(!map.open)return l;for(const[k,p]of map.props){if(!WINDOWS.includes(p.place)||p.type!=='scenery'&&p.type!=='person')continue;const d=((p.dir==null?2:p.dir)+2)%4,x=k%map.W,z=k/map.W|0,a=x+DX[d],c=z+DZ[d];
    if(a>=0&&c>=0&&a<map.W&&c<map.H&&map.open[c*map.W+a])l.push({p,d,x,z,a,c});}return l;
}
function windowHoles(TOP){
  const slim=new Map(),at=(x,z)=>x<0||z<0||x>=map.W||z>=map.H?2:map.open[z*map.W+x]?1:map.g[z][x]===1?0:3;
  for(const w of windowsHere()){
    for(const s of[-1,1]){const x=w.a+DX[(w.d+1)&3]*s,z=w.c+DZ[(w.d+1)&3]*s;if(at(x,z)===0&&[1,2].includes(at(x+DX[w.d],z+DZ[w.d])))slim.set(z*map.W+x,w.d);}
    // what is left of the wall round it, with the same paper on it as the wall beside it
    const g=new THREE.Group(),part=(x0,x1,y0,y1)=>{if(y1-y0<.02)return;const q=new THREE.PlaneGeometry(x1-x0,y1-y0),u=q.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(u.getX(i)*(x1-x0)+x0+2)/4,(u.getY(i)*(y1-y0)+y0)/TOP);const m=new THREE.Mesh(q,wallM);m.position.set((x0+x1)/2,(y0+y1)/2,-2);g.add(m);};
    g.position.set(w.x*CELL,0,w.z*CELL);g.rotation.y=facing((w.d+2)%4);
    if(w.p.place==='pane'){part(-2,2,0,1);part(-2,2,2.8,TOP);part(-2,-1.2,1,2.8);part(1.2,2,1,2.8);}else part(-2,2,3.4,TOP);floorG.add(g);
  }
  return slim;
}
// What goes past the windows, and the houses that stand out there.
function outside(){
  const o=lookOut(),W=windowsHere(),ps=o.passing&&typeof o.passing==='object'?o.passing:null;if(!W.length||!ps&&!o.town)return;
  const d=new THREE.Object3D(),h=(i,n)=>{const v=Math.sin(i*12.99+n*78.2)*43758.5;return v-Math.floor(v);},spot=(w,far,side)=>[w.x*CELL+DX[w.d]*far+DX[(w.d+1)&3]*side,w.z*CELL+DZ[w.d]*far+DZ[(w.d+1)&3]*side];
  // windows side by side share one piece of the world
  const sides=[...new Map(W.map(w=>[w.d+':'+(DX[w.d]?w.x:w.z),w])).values()].slice(0,4);
  if(ps){const ice=ps.kind!=='snow'&&ps.kind!=='bubbles',n=ice?34:90,sp=Number.isFinite(+ps.speed)?+ps.speed:1,top=30;
    for(const w of sides){const im=new THREE.InstancedMesh(ice?G.oct:G.ball,ice?lam(0x4f8296,{emissive:0x0e2a36,fog:false}):bas(ps.kind==='snow'?0xe4f2f8:0x9fe8f4,{fog:false,transparent:true,opacity:.75}),n),l=Array.from({length:n},(_,i)=>{const far=ice?9+26*h(i,1):4+16*h(i,1),[x,z]=spot(w,far,(h(i,2)-.5)*far*2.6),s=ice?.5+far*.09*h(i,3):.03+.05*h(i,3);return{x,z,y:h(i,4)*top,s,v:.7+.6*h(i,5)};});
      im.frustumCulled=false;im.userData.moves=true;floorG.add(im);turners.push(()=>{l.forEach((q,i)=>{const y=((q.y+time*sp*q.v)%top+top)%top-top/2+1;d.position.set(q.x+(ice?0:Math.sin(time*.6+i)*.4),y,q.z);d.rotation.set(i,i*2+time*.05*(ice?1:0),0);d.scale.set(q.s,ice?q.s*1.5:q.s,q.s);d.updateMatrix();im.setMatrixAt(i,d.matrix);});im.instanceMatrix.needsUpdate=true;});}
  }
  if(o.town)for(const w of sides){const box=[],lit=[],put=(l,c,far,side,y,a,b,e)=>{const[x,z]=spot(w,far,side);l.push([c,x,y,z,DX[w.d]?e:a,b,DX[w.d]?a:e]);};
    for(let i=0;i<15;i++){const row=i%3,far=27+row*12+3*h(i,1),side=(i-7)*6.2+2*h(i,2),a=5+3*h(i,3),b=2.6+row*1.7+2*h(i,4);if(!row&&Math.abs(side)<7)continue;put(box,[0x2c4650,0x3a5058,0x46423e][i%3],far,side,b/2,a,b,5);put(box,0xd8ecf2,far,side,b+.12,a+.5,.3,5.5);for(let j=0;j<4;j++)if(h(i*7+j,6)>.35)put(lit,j%3?0xffd48a:0xffb860,far-2.55,side-a*.32+(j%2)*a*.6,b*.35+(j>>1)*b*.35,.6,.75,.06);}
    // the white stall, and everybody who is waiting at it
    put(box,0xf0f6f8,17,2.5,1.1,3,2.2,1.6);put(box,0x8fd8f0,17,2.5,2.5,3.4,.3,2.2);put(lit,0xd8faff,16.1,2.5,1.5,2,.7,.06);
    for(let i=0;i<9;i++){const c=[0x26343c,0x4a3a34,0x36424c,0x5a4a3c][i%4],s=.3-i*1.15;put(box,c,16+.5*h(i,8),s,.75,.55,1.1+.2*h(i,9),.4);put(box,[0xc89878,0x8a6a58,0x9fc8c0][i%3],16+.5*h(i,8),s,1.5+.1*h(i,9),.28,.3,.28);}
    for(const[l,m]of[[box,lam(0xffffff)],[lit,bas(0xffffff,{fog:false})]]){const im=new THREE.InstancedMesh(G.box,m,l.length),c=new THREE.Color();d.rotation.set(0,0,0);l.forEach(([col,x,y,z,...s],i)=>{d.position.set(x,y,z);d.scale.set(...s);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.setHex(col));});floorG.add(im);}}
}

/* ---------- things ----------
   One function for each of the places that data.js lists under "things". T has b and y (a box and a cylinder, as in placeSet()), ball and cone, and tip, which puts a turned box.
   Everything stands inside one tile, 4 units wide: +z is the front, and the wall behind it is at z = -2. */
const TRIM={wren:[0x4a3626,0xa87a4c],council:[0x4a2c1c,0xb88a48],salon:[0x4a2c1c,0xc89a4a],ward:[0xe8f0f4,0xa8c0cc],kestrel:[0x8a96aa,0xe07c34],earth:[0xf0ece0,0xc8b89a],venus:[0xe8d8b8,0xb07a3c]},trim=()=>TRIM[viewSet]||[0x46545c,0x8fa8b0];
// A piece of a fallen roof of ice, from the floor right up to what is left of the ceiling
const ICEFALL=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:0x16303a});let iceGeo=null;
function iceChunk(){
  if(iceGeo)return iceGeo;iceGeo=new THREE.BoxGeometry(2,2,2,5,5,5).toNonIndexed();const P=iceGeo.attributes.position,C=new Float32Array(P.count*3),c=new THREE.Color(),a=new THREE.Color(0x35708f),w=new THREE.Color(0xb4d8e6),hash=(x,y,z,s)=>{const h=Math.sin(Math.round(x*50)*12.9+Math.round(y*50)*78.2+Math.round(z*50)*37.7+s)*43758.5;return h-Math.floor(h);};
  // the same corner always moves the same way, so that the faces stay closed. Nothing goes outside the box it is made from, and edges are broken off more than faces
  for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),P.getZ(i)],rim=v.filter(n=>Math.abs(n)>.99).length;P.setXYZ(i,...v.map((n,q)=>Math.abs(n)>.99?n*(1-(.04+.07*rim)*hash(...v,q)):n+.24*(hash(...v,q+5)-.5)));}
  for(let i=0;i<P.count;i+=3){const n=hash(P.getX(i),P.getY(i+1),P.getZ(i+2),9);c.copy(a).lerp(w,.1+.5*n+.25*Math.max(0,P.getY(i+1)));for(let j=0;j<3;j++)c.toArray(C,(i+j)*3);}
  iceGeo.setAttribute('color',new THREE.BufferAttribute(C,3));iceGeo.computeVertexNormals();return iceGeo;
}
const THINGS={
  // the roof, come down. art box: somebody's lunch box is beside it
  icefall({g,b,art}){const top=clamp(+((map&&map.data||{}).height)||3.5,3.5,10);for(const[x,y,z,w,h,d,r,t]of[[-.1,top*.55,-.15,1.55,top*.68,1.35,.35,.1],[1,1,.5,.85,1.05,.8,.9,-.22],[-1.15,.45,1.15,.55,.5,.5,1.1,.3],[1.35,.3,-1.3,.5,.35,.5,.5,.2],[.3,.22,1.75,.35,.26,.28,.9,.1],[-1.75,.16,-.6,.24,.18,.26,.2,.4]]){const m=add(g,iceChunk(),ICEFALL,x,y,z,w,h,d);m.rotation.set(0,r,t);}
    if(art==='box'){for(const[c,y,h]of[[0x8a3a2c,.15,.3],[0xa84a38,.33,.07]]){const m=b(c,1.25,y,1.7,.62,h,.36);m.rotation.y=.5;}const m=b(0xc8ccd0,1.25,.42,1.7,.24,.05,.05);m.rotation.y=.5;}},
  // a slab of it that lies along three tiles, with its ends close to the middle of the tiles on both sides, so that it can lie on somebody's arm
  iceslab({g}){for(const[x,y,z,w,h,d,r,t]of[[0,1.02,-.25,3.5,1.02,1.5,0,0],[.5,2.1,-.5,2.1,.62,1.1,.14,.06],[-1.7,.25,1.45,.4,.28,.35,.7,.2],[1.5,.2,1.5,.5,.24,.4,.3,.1],[2.6,.14,1.55,.24,.17,.22,1,.2],[-2.92,.5,.02,.68,.5,.75,0,.05]]){const m=add(g,iceChunk(),ICEFALL,x,y,z,w,h,d);m.rotation.set(0,r,t);}},
  // a table that folds, with two crossed legs at each end. The front is where whoever is to sign stands
  writing({g,b,y,ball}){for(const x of[-.62,.62]){for(const t of[-.62,.62]){const l=b(0x4a3524,x,.46,.1,.05,1.1,.06);l.rotation.x=t;}b(0x4a3524,x,.9,.1,.06,.05,.66);}b(0x4a3524,0,.46,.1,1.24,.04,.04);b(0x7a5636,0,.95,.1,1.6,.05,.78);b(0x8f6844,0,.978,.1,1.52,.012,.7);
    for(const[x,z,r,c]of[[.13,.08,.1,0xe4dcc4],[.1,.13,-.04,0xfaf5e6]]){const s=b(c,x,.99+(r<0?.006:0),z,.34,.008,.46);s.rotation.y=r;}for(let i=0;i<4;i++){const l=b(0x6a6878,.1+(i===3?-.04:0),1.002,-.02+i*.055,i===3?.18:.26,.003,.012);l.rotation.y=-.04;}b(0x6a6878,.14,1.002,.3,.2,.003,.008);
    const p=y(0x14181e,.4,1.0,.2,.014,.3);p.rotation.set(Math.PI/2,0,.5);const n=y(0xd8b050,.335,1.0,.318,.01,.06);n.rotation.set(Math.PI/2,0,.5);y(0x1c2430,.56,1.02,-.08,.055,.08);
    y(0xb08a3c,-.52,1.0,.02,.14,.05);y(0xb08a3c,-.52,1.06,.02,.1,.08);ball(0xfff0c0,-.52,1.2,.02,.1,.14,.1,'bas');y(0xb08a3c,-.52,1.35,.02,.075,.05);const s=glow(0xffc470,2,.6);s.position.set(-.52,1.22,.02);g.add(s);throbOf(s,.55,.08,2.6);},
  pane({g,b,name}){const[c,t]=trim(),hole=windowBehind;for(const x of[-1.22,1.22])b(t,x,1.9,-1.96,.14,1.96,.26);b(t,0,2.84,-1.96,2.58,.14,.26);b(t,0,.95,-1.86,2.8,.1,.42);b(c,0,1.9,-1.98,.07,1.8,.08);b(c,0,2.05,-1.98,2.4,.07,.08);
    if(hole)add(g,G.box,lam(0x9fd0ff,{transparent:true,opacity:.07,depthWrite:false}),0,1.9,-2,2.4,1.8,.02);else b(0x12202a,0,1.9,-2,2.4,1.8,.03,'bas');
    if(viewSet==='council'){b(0x6a4a2c,0,2.98,-1.84,3.3,.06,.06);for(const x of[-1.38,1.38])for(let i=0;i<3;i++)b(i%2?0x9a4438:0xa84e40,x+(i-1)*.17,1.9,-1.84-(i%2)*.05,.18,2.12,.07);}},
  // a window that somebody painted on a wall
  painted({b,ball,g}){const[,t]=trim();b(0x7cc4ee,0,2.2,-1.93,2.9,.95,.04,'bas');b(0xa8dcf4,0,1.62,-1.93,2.9,.3,.04,'bas');b(0x6ab04a,0,1.22,-1.92,2.9,.62,.04,'bas');ball(0xffe27a,.85,2.3,-1.9,.24,.24,.02,'bas');for(const[x,y,w]of[[-.8,2.35,.4],[-.5,2.42,.3],[.1,2.05,.34]])ball(0xffffff,x,y,-1.9,w,.12,.02,'bas');for(const[x,h]of[[-1,.3],[-.3,.22],[.55,.34]]){b(0x6a4a2c,x,1.42,-1.89,.05,h,.02,'bas');ball(0x3f8a3a,x,1.5+h*.6,-1.88,.19,.22,.02,'bas');}
    for(const x of[-1.5,0,1.5])b(t,x,1.8,-1.86,x?.12:.06,1.84,.1);for(const y of[.9,1.85,2.7])b(t,0,y,-1.86,3.1,y===1.85?.06:.12,.1);for(const[x,y,a]of[[.35,2.2,.5],[.52,1.98,-.3],[.42,1.74,.35]]){const m=b(0x2a2a30,x,y,-1.8,.025,.28,.01,'bas');m.rotation.z=a;}},
  mirror({b,y}){b(0x6a4a2c,0,1.75,-1.86,1.7,2.9,.12);b(0xc89a4a,0,1.75,-1.8,1.5,2.7,.05);b(0x8fb4c4,0,1.75,-1.77,1.3,2.5,.02,'bas');b(0x6a90a4,0,.95,-1.76,1.3,.9,.02,'bas');for(const[x,w]of[[-.2,.14],[.08,.06]]){const m=b(0xd4eef4,x,1.9,-1.75,w,1.8,.01,'bas');m.rotation.z=-.4;}},
  frontdoor({b,y,ball,name,art,g}){const c={blue:0x2a5a9a,red:0x8a3228,green:0x2f6a4a,wood:0x6a4428,white:0xe4ecf0,iron:0x4a545e}[art]||0x6a4428,[,t]=trim();b(t,0,1.55,-1.9,2.1,3.1,.2);b(c,0,1.42,-1.78,1.6,2.75,.1);const k=new THREE.Color(c).multiplyScalar(.72).getHex();for(const x of[-.38,.38])for(const[h,s]of[[.7,.9],[1.85,1.1]])b(k,x,h,-1.72,.5,s,.03);ball(0xd9b04a,.62,1.3,-1.66,.07,.07,.07);b(0xd9b04a,0,2.55,-1.71,.3,.16,.02);b(0x8a8f96,0,.08,-1.45,2.2,.16,.9);b(0x5a4a3a,0,.175,-1.35,1.2,.03,.5);
    y(0x2a2e34,1.35,2.5,-1.8,.05,.3);ball(0xffe0a0,1.35,2.3,-1.7,.13,.17,.13,'bas');const s=glow(0xffd48a,2,.5);s.position.set(1.35,2.3,-1.55);g.add(s);},
  // A staircase going up. Where there is wall on both sides of its tile it is set into the wall, with a frame round its mouth like a door has. art gate: barred and padlocked
  steps({b,g,y,art}){
    const c=viewSet==='council'||viewSet==='wren'?0x7a5232:0x7c8890,dark=new THREE.Color(c).multiplyScalar(.82).getHex(),W=map&&map.W,x=placeK%W,z=placeK/W|0,side=((((map.props.get(placeK)||{}).dir|0))+1)%4,solid=i=>{const r=map.g[z+DZ[i]];return!r||r[x+DX[i]]===1||r[x+DX[i]]===undefined;},inset=placeK>=0&&solid(side)&&solid((side+2)%4);
    const wide=inset?3.9:2.7,n=inset?11:9;if(!inset)b(0x05070a,0,1.75,-1.94,2.9,3.5,.06,'bas');
    for(let i=0;i<n;i++)b(i%2?c:dark,0,(i+1)*.15+.01,(inset?1.55:1.2)-i*.32,wide,(i+1)*.3,.34);
    for(const s of[-1,1]){if(!inset)b(0x3a424a,s*1.42,1.75,-.3,.12,3.5,3.1);const r=b(0xb08a5a,s*(wide/2-.14),inset?2.35:1.75,inset?.1:-.1,.08,.1,3.9);r.rotation.x=.75;if(inset)b(0x4c5a64,s*1.88,1.7,1.9,.28,3.4,.34);}
    if(inset){const top=topAt(x,z);b(0x4c5a64,0,3.42,1.9,4,.26,.34);b(0x05070a,0,3.6,0,4,.1,3.9);b(0x05070a,0,2,-1.97,4,4,.04,'bas');if(top>3.6)add(g,G.box,wallM,0,(top+3.5)/2,1.9,4,top-3.5,.3);}
    const s=glow(0xffdca0,3,.5);s.position.set(0,3,inset?-1:-1.5);g.add(s);
    if(art==='gate'){const gz=inset?1.72:1.4;for(let i=0;i<9;i++)y(0x2a3138,-1.6+i*.4,1.5,gz,.045,3);for(const h of[.25,1.55,2.95])b(0x2a3138,0,h,gz,3.6,.09,.09);for(let i=0;i<5;i++){const o=add(g,G.oct,pm(0x98a2aa),-.28+i*.14,1.5-.05*(2-Math.abs(i-2)),gz+.09,.08,.05,.05);o.rotation.z=i;}b(0xc89a3c,0,1.3,gz+.12,.24,.22,.1);}
  },
  stepsdown({b,g,art}){const c=0x6a747c;if(art==='boards')for(let i=0;i<5;i++){const o=b(i%2?0x8a6238:0x7a5630,(i%2?.06:-.05),.1+.02*(i%2),-1.5+i*.58,2.9,.07,.5);o.rotation.y=.05*(i%3-1);}b(0x020304,0,.02,-.3,2.5,.03,3,'bas');
    if(art==='ladder'){for(const x of[-.42,.42])b(0x9a7448,x,.75,-1.3,.1,1.5,.1);for(let i=0;i<4;i++)b(0xb08a5a,0,.1+i*.36,-1.3,.84,.07,.07);}else for(let i=0;i<5;i++)b(new THREE.Color(c).multiplyScalar(1-i*.19).getHex(),0,.04-i*.002,1.1-i*.42,2.4,.03,.38);for(const x of[-1.35,1.35]){for(const z of[-1.75,-.2,1.3])b(0x8a949c,x,.6,z,.09,1.2,.09);b(0xa8b2ba,x,1.2,-.22,.1,.09,3.2);b(0x8a949c,x,.65,-.22,.05,.05,3.2);}b(0xa8b2ba,0,1.2,-1.78,2.8,.09,.1);b(0x8a949c,0,.65,-1.78,2.8,.05,.05);const s=glow(0xffb860,2.4,.45);s.position.set(0,.3,-1.2);g.add(s);},
  hole({g,ball,b,cone}){const c=viewSet==='deep'||viewSet==='mine'?[0x5a4a40,0x6e5a4c]:viewSet==='wreck'?[0x56626e,0x6c7a88]:[0x6a96a8,0x86b4c4];ball(0x010203,0,1.15,-1.86,1.1,1.1,.12,'bas');for(let i=0;i<13;i++){const a=i/13*TAU,r=1.22+.12*Math.sin(i*5),m=add(g,G.oct,pm(c[i%2]),Math.cos(a)*r,1.15+Math.sin(a)*r,-1.82,.36+.1*Math.sin(i*3),.3,.3);m.rotation.set(i,i*2,i);}for(let i=0;i<5;i++)add(g,G.oct,pm(c[i%2]),-1+i*.55,.1,-1.1+.35*Math.sin(i*4),.24,.16,.22).rotation.y=i;},
  // the round door in the side of a ship
  hatch({g,b,y,art}){b(0x4a5660,0,1.75,-1.88,3.8,3.5,.24);for(const x of[-1.7,1.7])for(let i=0;i<6;i++)b(0x8a98a4,x,.35+i*.56,-1.74,.1,.1,.05);const r=(c,s,z,w)=>{const m=y(c,0,1.5,z,s,w);m.rotation.x=Math.PI/2;return m;};r(0x8a98a4,1.28,-1.72,.14);r(0x5c6c78,1.1,-1.64,.16);r(0xa87a3c,.5,-1.52,.07);r(0x5c6c78,.4,-1.5,.09);for(let i=0;i<4;i++){const m=b(0xa87a3c,0,1.5,-1.47,.07,1,.07);m.rotation.z=i*Math.PI/4;}y(0x2a2e34,0,3.05,-1.6,.16,.22);const l=add(g,G.ball,pm(0xffe2a0,'bas'),0,2.9,-1.55,.15,.17,.15),s=glow(0xffd890,5,.75);s.position.set(0,2.9,-1.35);g.add(s);},
  lift({g,b}){const[,t]=trim();b(t,0,1.6,-1.88,2.9,3.2,.22);for(const x of[-.6,.6]){b(0xa8b4be,x,1.45,-1.76,1.16,2.8,.06);b(0x8c98a4,x,1.45,-1.72,.8,2.3,.02);}b(0x14181e,0,1.45,-1.72,.04,2.8,.03,'bas');b(0x14181e,0,3,-1.75,1,.2,.03);for(let i=0;i<4;i++)b(i===1?0xffc860:0x5a4a2c,-.3+i*.2,3,-1.72,.12,.1,.02,'bas');b(0x3a424a,1.68,1.35,-1.9,.3,.5,.08);b(0xffc860,1.68,1.35,-1.84,.12,.12,.03,'bas');const s=glow(0xffe0a0,2,.4);s.position.set(0,3,-1.5);g.add(s);},
  rope({g,y,b,ball}){const top=clamp(+((map&&map.data||{}).height)||3.5,3.5,10);for(let i=0;i<Math.ceil(top/.3);i++){const m=y(i%2?0xd8b878:0xb89458,0,i*.3+.15,0,.065,.31);m.rotation.z=.1*(i%2?1:-1);}for(let i=0;i<3;i++){const o=add(g,G.cyl,pm(i%2?0xb89458:0xd8b878),0,.06+i*.1,0,.62-i*.1,.1,.62-i*.1);o.rotation.y=i;}ball(0xc83a2c,0,1.35,0,.13,.13,.13);ball(0x2f6ac8,0,1.62,0,.13,.13,.13);const s=glow(0xffe0a0,3.4,.4);s.position.set(0,1.5,.3);g.add(s);},
  postbox({b,y,ball}){y(0x6a4a2c,0,.6,0,.09,1.2);b(0x3a6a9a,0,1.45,0,.62,.5,.95);const m=y(0x3a6a9a,0,1.7,0,.31,.95);m.rotation.x=Math.PI/2;b(0x2a4a70,0,1.5,.49,.5,.5,.03);b(0xd8e0e8,0,1.62,.51,.34,.05,.02);b(0xc83a2c,.36,1.85,-.1,.05,.42,.06);b(0xc83a2c,.36,2,.06,.05,.14,.28);ball(0xb04a30,.55,.09,.5,.09,.11,.09);},
  locker({b,y,art}){const c=art==='plain'?[0x7a5232,0x8c6240]:viewSet==='wren'?[0x3f6a6a,0x35595a]:[0x5a6e80,0x4c5e6e];for(const x of[-.72,.72]){b(c[0],x,1.3,-1.45,1.36,2.6,1);b(c[1],x,1.3,-.94,1.22,2.42,.04);if(art!=='plain')for(let i=0;i<4;i++)b(0x1c2830,x,2.2-i*.1,-.91,.7,.035,.02);b(0xd0c8b0,x+(x<0?.45:-.45),1.25,-.9,.07,.3,.06);b(0xf0e8d0,x,1.72,-.91,.42,.16,.02);}b(0x2a3238,0,.06,-1.45,2.84,.12,1.02);if(art!=='plain'){b(0xc8503c,-.9,2.78,-1.4,.55,.36,.4);b(0xf0e0c0,-.9,2.8,-1.19,.3,.16,.02);b(0x8a6a48,.6,2.74,-1.4,.9,.28,.55);}},
  drawers({b,y,g,art}){if(art==='lit'){for(let r=0;r<7;r++)for(let i=0;i<7;i++)if((r*3+i)%2)b(0xffe2a0,-1.32+i*.44,.47+r*.4,-.88,.34,.05,.04,'bas');const s=glow(0xffd48a,5,.55);s.position.set(0,1.5,-.7);g.add(s);throbOf(s,.5,.14,1.4);}
    b(0x6a4428,0,1.5,-1.4,3.2,3,.95);for(let r=0;r<7;r++)for(let i=0;i<7;i++){b((r+i)%3?0x8a5c36:0x946640,-1.32+i*.44,.32+r*.4,-.9,.39,.34,.05);b(0xd9b04a,-1.32+i*.44,.32+r*.4,-.86,.07,.07,.04);}},
  reels({b,y}){b(0x46525c,0,1.5,-1.4,3.4,3,.9);b(0x20282e,0,2,-.94,3.1,1.6,.03);for(const x of[-.78,.78]){const r=(c,s,z)=>{const m=y(c,x,2.05,z,s,.06);m.rotation.x=Math.PI/2;};r(0xb8c4cc,.62,-.88);r(0x6a4a34,.48,-.84);r(0xe0e8ec,.16,-.8);}for(let i=0;i<8;i++)b([0x5fe08a,0xffb03a,0x4fe0ff][i%3],-1.2+i*.34,.85,-.93,.14,.08,.03,'bas');},
  sink({b,y,art}){b(0x7a5436,0,.5,-1.45,2.9,1,.95);for(const x of[-.7,.7]){b(0x8c6444,x,.5,-.96,1.2,.8,.03);b(0xd0c8b0,x+(x<0?.4:-.4),.6,-.93,.06,.2,.04);}b(0xd8e4e8,0,1.06,-1.45,3,.14,1.05);b(0x8aa4ae,0,1.1,-1.4,1.5,.08,.66);b(0x5a7480,0,1.145,-1.4,1.3,.01,.5);y(0xa8b4bc,0,1.5,-1.85,.05,.7);const m=y(0xa8b4bc,0,1.84,-1.66,.05,.42);m.rotation.x=Math.PI/2;y(0xa8b4bc,0,1.76,-1.47,.05,.16);for(const x of[-.26,.26]){y(0xa8b4bc,x,1.25,-1.85,.03,.2);b(0xc8d4da,x,1.36,-1.85,.18,.04,.05);}for(let i=0;i<4;i++){const q=y(0xf0ece0,-1.2+i*.12,1.3,-1.35,.2,.03);q.rotation.z=1.25;}b(0xc86a5a,1.15,.98,-.9,.5,.34,.04);},
  basin({b,y}){for(const x of[-.6,.6])for(const z of[-1.5,-.7])b(0x6a4a2c,x,.45,z,.08,.9,.08);b(0x8a623c,0,.92,-1.1,1.5,.08,1.1);y(0xe8eef0,0,1.05,-1.1,.46,.2);y(0x8ac0d0,0,1.15,-1.1,.4,.02);b(0xe8d8c0,.42,1.1,-.75,.3,.24,.05);y(0xd8e4e8,-.55,1.15,-1.4,.14,.4);},
  bucket({b,y,g,art}){const d=new THREE.Mesh(new THREE.CylinderGeometry(.5,.38,.8,16,1,true),pm(0x9aa6ae));d.material.side=THREE.DoubleSide;d.position.set(0,.4,0);g.add(d);y(0x5a666e,0,.02,0,.38,.04);y(art==='onion'?0xc88a4a:0x6ab0c4,0,.66,0,.46,.02);for(const h of[.14,.74])y(0x7c8890,0,h,0,h<.5?.42:.5,.04);const t=new THREE.Mesh(new THREE.TorusGeometry(.48,.025,6,18,Math.PI),pm(0x5a666e));t.position.set(0,.78,0);t.rotation.x=.9;g.add(t);if(art==='onion')for(let i=0;i<7;i++)add(g,G.ball,pm(i%2?0xd89a54:0xa86438),Math.cos(i*2.4)*.26,.7,Math.sin(i*2.4)*.26,.14,.05,.12);},
  pump({b,y,ball,g}){b(0x5a666e,0,.1,-.4,1.1,.2,1.1);y(0x3a6a5a,0,.95,-.4,.2,1.6);y(0x2f5648,0,1.8,-.4,.26,.14);ball(0x3a6a5a,0,1.95,-.4,.2,.16,.2);const s=y(0x3a6a5a,0,1.35,0,.09,.6);s.rotation.x=1.2;const h=b(0x8a96a0,-.5,1.9,-.4,1.1,.08,.1);h.rotation.z=.35;THINGS.bucket({g:g.add(new THREE.Group())&&g.children[g.children.length-1],b,y:(...a)=>{const m=y(...a);m.position.z+=.6;return m;}});g.children.filter(o=>o.isGroup).forEach(o=>o.position.z=.6);},
  seat({b,art}){const c=viewSet==='ward'||viewSet==='council'?0x8a5c36:0x7a6248;for(let i=0;i<3;i++)b(i%2?c:new THREE.Color(c).multiplyScalar(1.1).getHex(),0,.62,-.05-i*.24,2.9,.08,.21);for(const h of[.98,1.24])b(c,0,h,-.72,2.9,.2,.07);for(const x of[-1.2,1.2]){b(0x2c343c,x,.3,-.3,.1,.6,.66);b(0x2c343c,x,1,-.68,.1,.8,.08);b(0x2c343c,x,.9,-.25,.09,.07,.8);}
    // snow along the back and on the free end, and somebody's bag in front
    if(art==='snow'||art==='snowbag'){b(0xf4faff,0,1.36,-.72,2.84,.05,.1);b(0xf4faff,-.95,.675,-.3,.8,.04,.5);b(0xf4faff,1,.675,-.32,.7,.03,.46);}if(art==='snowbag'||art==='bag'){b(0x5a4a30,0,.18,.3,.26,.3,.4);b(0x3a2c1c,0,.25,.3,.275,.04,.415);b(0x3a2c1c,0,.41,.3,.03,.03,.16);for(const z of[.23,.37])b(0x3a2c1c,0,.37,z,.03,.08,.03);}},
  chair({b,art}){const c=art==='captain'?0x8a4a34:0x8a5c36;b(c,0,.66,0,.85,art==='captain'?.2:.08,.8);b(c,0,1.3,-.38,.85,.9,art==='captain'?.18:.07);if(art==='captain'){for(const x of[-.48,.48])b(0x3a2c22,x,.95,0,.1,.1,.75);b(0x2c343c,0,.3,0,.18,.6,.18);b(0x2c343c,0,.05,0,.9,.1,.9);}else for(const x of[-.36,.36])for(const z of[-.33,.33])b(0x6a4428,x,.31,z,.07,.62,.07);},
  // names are cut in the top of it. What is left on it depends on art: a, b or c, and nothing without one
  longtable({b,y,ball,g,art}){
    for(let i=0;i<4;i++)b(i%2?0x7a5232:0x8a5e3a,0,.9,-.51+i*.34,4,.09,.33);for(const x of[-1.5,1.5]){for(const z of[-.4,.4])b(0x5a3a22,x,.43,z,.16,.86,.16);b(0x5a3a22,x,.25,0,.1,.1,.8);}b(0x5a3a22,0,.25,0,3,.1,.1);
    for(const z of[-1.15,1.15]){b(0x805634,0,.5,z,3.9,.09,.5);for(const x of[-1.5,1.5])b(0x5a3a22,x,.23,z,.14,.46,.38);}
    for(let i=0;i<9;i++)b(0x4a2e1a,-1.7+i*.42,.948,(i*7%5-2)*.2,.24,.006,.03);
    const mug=(x,z)=>{y(0x9aa2a8,x,1.05,z,.085,.2);b(0x9aa2a8,x+.11,1.05,z,.06,.1,.03);},plate=(x,z,c)=>{y(0xd8d2c4,x,.965,z,.2,.03);if(c)ball(c,x,1,z,.11,.06,.09);};
    if(art==='a'){mug(-1.3,-.3);plate(-.85,-.35,0xa8623a);mug(.9,.32);mug(1.15,.2);y(0x6a4428,.1,1.0,0,.3,.12);ball(0xc89048,.1,1.1,0,.22,.1,.14);}
    if(art==='b'){plate(-1.1,.32);plate(1,-.34,0xd8c070);mug(.55,-.3);y(0xb08a3c,0,.99,0,.12,.1);y(0xf0e6c8,0,1.15,0,.045,.24);ball(0xffd080,0,1.32,0,.035,.06,.035,'bas');const s=glow(0xffc470,1.5,.6);s.position.set(0,1.32,0);g.add(s);throbOf(s,.55,.1,3.1);}
    if(art==='c'){mug(-.4,.25);mug(-.2,-.3);const m=y(0x9aa2a8,1.2,1.03,.05,.085,.2);m.rotation.z=Math.PI/2;plate(.5,.36);}},
  lamppost({g,y,b,ball,art}){y(0x2c343c,0,.12,0,.28,.24);y(0x3a444e,0,1.5,0,.07,2.8);b(0x3a444e,0,2.7,0,.7,.06,.06);b(0x2c343c,0,2.95,0,.42,.05,.42);for(const x of[-.18,.18])for(const z of[-.18,.18])b(0x2c343c,x,3.2,z,.04,.5,.04);b(art==='out'?0x3a4a52:0xffe2a0,0,3.2,0,.3,.42,.3,art==='out'?'':'bas');add(g,G.cone,pm(0x2c343c),0,3.6,0,.34,.3,.34);if(art!=='out'){const s=glow(0xffd48a,4.5,.8);s.position.y=3.2;g.add(s);throbOf(s,.8,.08,2.3);poolOf(g,0xffc470,7,.5);}},
  lamp({g,y,b,ball,art}){for(const x of[-.5,.5])for(const z of[-.4,.4])b(0x6a4428,x,.4,z,.07,.8,.07);b(0x8a5c36,0,.83,0,1.3,.07,1.05);y(0xb08a3c,0,.95,0,.24,.16);y(0xb08a3c,0,1.1,0,.12,.14);const lit=art!=='out';ball(lit?0xfff0c0:0x4a5a62,0,1.36,0,.19,.28,.19,lit?'bas':'');y(0xb08a3c,0,1.64,0,.11,.08);if(lit){const s=glow(0xffd48a,3.6,.75);s.position.y=1.38;g.add(s);throbOf(s,.75,.08,2.3);}},
  bottle({g,y,b,ball,art}){for(const x of[-.5,.5])for(const z of[-.4,.4])b(0x6a4428,x,.4,z,.07,.8,.07);b(0x8a5c36,0,.83,0,1.3,.07,1.05);
    if(art==='buttons'){for(let i=0;i<19;i++){const a=i*2.4,r=.05+.17*((i*7%10)/10),q=y([0x2f3a58,0x8a6a3c,0x3c5a48,0xb8a888][i%4],Math.cos(a)*r,.9+i*.018,Math.sin(a)*r,.085,.03);q.rotation.set(Math.sin(i*3)*.5,0,Math.cos(i*5)*.5);}add(g,G.cyl,lam(0xd8eef4,{transparent:true,opacity:.28,depthWrite:false}),0,1.17,0,.3,.62,.3);y(0xd8eef4,0,1.5,0,.27,.05);return;} // a jam jar
    const k=art==='jar'?2.2:1,c=lam(0x3aa0e8,{transparent:true,opacity:.6,emissive:0x0c4a7a,depthWrite:false});add(g,G.cyl,c,0,.87+.2*k,0,.13*k,.4*k,.13*k);add(g,G.cyl,c,0,.87+.47*k,0,.055*k,.16*k,.055*k);y(0xd8c8a0,0,.87+.57*k,0,.065*k,.06*k);ball(0xbff4ff,0,.87+.15*k,0,.07*k,.09*k,.07*k,'bas');const s=glow(0x6fd0ff,2*k,.6);s.position.y=.9+.18*k;g.add(s);throbOf(s,.5,.18,1.6);},
  // A rowing boat. In a harbor it floats beside a small pier, with steps down to it from the edge. Anywhere else it lies in a hole full of water.
  // one tile of a long white streetcar, lit up inside: back, door and front stand side by side
  tram({g,b,y,ball,art}){const end=art==='front'?1:art==='back'?-1:0,w=end?3.8:4,x0=end*-.1,white=0xeef4f6,lit='bas';
    b(0x28323a,x0,.3,0,w-.2,.3,2.3);for(const x of[-1.1,1.1])for(const z of[-1.05,1.05]){const m=y(0x1a2026,x,.28,z,.28,.16);m.rotation.x=Math.PI/2;}
    b(white,x0,.95,0,w,1,2.6);b(0x8fd4e8,x0,1.3,0,w+.01,.07,2.63);b(white,x0,3,0,w,.34,2.6);b(0xd4dee2,x0,3.24,0,w-.2,.16,2.2);b(0xffe6b0,x0,2.14,0,w-.1,1.4,2.46,lit);
    for(const s of[-1,1])for(const x of[-1.95,-.66,.66,1.95]){if(end&&x===end*1.95)continue;if(art==='door'&&s>0&&Math.abs(x)<1)continue;b(white,x,2.14,s*1.27,.16,1.45,.07);}
    for(const s of[-1,1])for(const x of[-1.3,0,1.3]){if(art==='door'&&s>0&&!x)continue;for(const d of[-.42,.42])b(0xf7ecd2,x+d,2.14,s*1.245,.22,1.35,.04);}
    if(art==='door'){b(0xfff2cc,0,1.62,1.3,1.16,2.4,.05,lit);for(const x of[-.68,.68])b(0x8fb4c0,x,1.62,1.33,.1,2.5,.1);b(0x5c6c78,0,.32,1.62,1.3,.12,.5);b(0x8fb4c0,0,.56,1.44,1.3,.1,.3);b(0x2a7fa0,0,2.99,1.33,3.2,.3,.05);}
    if(end){b(white,end*1.82,2.14,0,.1,1.45,.5);for(const z of[-1.2,1.2])b(white,end*1.8,2.14,z,.16,1.45,.2);for(const z of[-.8,.8])ball(0xfff6d8,end*1.84,.95,z,.14,.16,.16,lit);}
    const s=glow(0xffe2a8,6,.45);s.position.set(0,2,1.4);g.add(s);if(art==='door')poolOf(g,0xffdc9a,9,.5);},
  rowboat({g,b,y,ball}){
    const at=afloat(placeK),deep=at?waterDepth():0,wood=0x7a5c3a,pale=0xb08c58,boat=new THREE.Group(),h=(...a)=>add(boat,G.box,pm(a[0]),...a.slice(1));g.add(boat);add(boat,hullShape(),HULL,0,0,0,1,1,1);
    for(const[z,w]of[[1.05,1.02],[.15,1.26],[-.75,1]])h(pale,0,.42,z,w,.06,.34);for(const[z,w,l]of[[1.1,.84,.9],[.15,1,1],[-.7,.7,.7]])h(0x8a6844,0,.2,z,w,.05,l);
    for(const s of[-1,1]){const o=new THREE.Group();o.position.set(s*.3,.5,.1);o.rotation.y=s*.07;boat.add(o);const r=add(o,G.cyl,pm(0xd0a868),0,0,0,.032,2.5,.032);r.rotation.x=Math.PI/2;add(o,G.box,pm(0xe0bc7c),0,0,-1.4,.19,.03,.6);add(boat,G.cyl,pm(0x2c343c),s*.69,.66,.1,.035,.18,.035);}
    add(boat,G.cyl,pm(0xc8402c),.02,.56,1.05,.13,.26,.13);
    const lamp=(x,y0,z,top)=>{y(0x2c343c,x,y0+top/2,z,.05,top);ball(0xffe2a0,x,y0+top+.12,z,.14,.18,.14,'bas');const s=glow(0xffd48a,3,.6);s.position.set(x,y0+top+.12,z);g.add(s);};
    if(!at){b(0x0c3440,0,.015,0,2.5,.03,3.8);for(let i=0;i<14;i++){const a=i/14*TAU;add(g,G.oct,pm(i%2?0x86b4c4:0x6a96a8),Math.cos(a)*1.35,.06,Math.sin(a)*1.95,.3,.14,.3).rotation.y=i;}boat.position.y=-.06;lamp(1.45,0,1.5,1.7);boat.userData.own='boat';bake(boat,'boat');return;}
    // the quay is at +z. Steps go down on the left to the pier, and the boat lies on the right of it
    const px=-.95,py=-deep+.38,n=4;for(let i=0;i<n;i++){const u=(i+1)/n;b(0x6f949c,px,-u*(deep-.38)-.16,2-.2-i*.36,1.5,.32,.4);}
    for(let i=0;i<9;i++)b(i%2?0x8a6a44:0x9a7a50,px,py,.42-i*.46,1.7,.1,.43);for(const z of[.5,-1.3,-3.2])for(const s of[-1,1]){y(0x5a4430,px+s*.82,py-.1,z,.1,1.3);}
    for(const s of[-1,1])b(0x5a4430,px+s*.72,py-.1,-1.4,.12,.14,3.9);lamp(px-.82,py,-3.2,2.3);
    boat.position.set(.82,-deep-.1,-1.3);boat.userData.moves=true;boat.userData.own='boat';bake(boat,'boat');g.userData.moves=true;turners.push(()=>{boat.position.y=-deep-.1+Math.sin(time*1.3)*.05;boat.rotation.z=Math.sin(time*1.1)*.03;boat.rotation.x=Math.sin(time*.9)*.015;});
    const r=y(0xc8b88c,.2,py+.12,.35,.025,1.1);r.rotation.z=1.25;
  },
  doorstep({b}){b(0x8a949c,0,.14,-1,2.6,.28,1.6);b(0xa0aab2,0,.4,-1.4,2.2,.26,.9);b(0x6a4a38,0,.545,-1.3,1.1,.03,.5);},
  post({b,y}){b(0x7a5232,0,1.75,0,.62,3.5,.62);for(const h of[.35,3.1])b(0x4a545e,0,h,0,.72,.16,.72);b(0x6a4428,0,3.35,0,2.6,.3,.7);for(const s of[-1,1]){const m=b(0x6a4428,s*.62,2.85,0,.2,1.3,.3);m.rotation.z=s*-.8;}},
  stake({b,y,g}){y(0x7a5232,0,.9,0,.1,1.8);y(0xc83a2c,0,1.55,0,.11,.3);b(0xc83a2c,.34,1.62,0,.6,.34,.03);for(let i=0;i<5;i++)add(g,G.oct,pm(0xa8ccd8),Math.cos(i*1.3)*.32,.08,Math.sin(i*1.3)*.32,.18,.12,.18);},
  // two long bones that lean together, with teeth
  jaw({g,cone,b}){for(const s of[-1,1])for(let i=0;i<9;i++){const u=i/8,m=b(0xe8e2cc,s*(1.7-.0*u-1.55*u*u),.2+3.5*u,-.2,.34-.12*u,.62,.4-.1*u);m.rotation.z=s*(u*u*1.1);if(i>0&&i<7){const q=cone(0xfaf6e6,s*(1.45-1.45*u*u),.2+3.5*u,0,.09,.34,.09);q.rotation.z=s*(1.5+u*.5);}}b(0x5a6068,0,.1,-.2,4,.2,1.1);},
  rib({b}){for(let i=0;i<10;i++){const u=i/9,m=b(0xe0dcc6,-1.1+2*Math.sin(u*1.5),.2+2.9*u,0,.34-.16*u,.52,.3-.12*u);m.rotation.z=-.9*(1-u)+.1-.5*u;}},
  // a whale cut out of ice, hung from the roof
  icewhale({g,b,y}){const top=clamp(+((map&&map.data||{}).height)||3.5,3.5,10),w=whale(.36,'#d4f2fa');w.g.traverse(o=>{if(o.isSprite)o.visible=false;else if(o.isMesh)o.material=ICE;});w.g.position.y=Math.min(2.7,top-1);w.g.rotation.y=.9;g.add(w.g);for(const z of[-.8,.8])y(0xb8c4cc,z*.6,(top+w.g.position.y)/2+.2,z*.5,.015,top-w.g.position.y);const s=glow(0x9fe4f4,4,.35);s.position.y=w.g.position.y;g.add(s);},
  clock({b,y}){const r=(c,s,z,w,k)=>{const m=y(c,0,2.2,z,s,w,k);m.rotation.x=Math.PI/2;};r(0x6a4428,.82,-1.86,.16);r(0xf4eedc,.7,-1.76,.04);for(let i=0;i<12;i++){const a=i*TAU/12,m=b(0x20242a,Math.sin(a)*.58,2.2+Math.cos(a)*.58,-1.73,i%3?.03:.06,.13,.01);m.rotation.z=-a;}for(const[l,a,w]of[[.34,-.9,.06],[.5,.35,.04]]){const m=b(0x20242a,Math.sin(a)*l/2,2.2+Math.cos(a)*l/2,-1.72,w,l,.01);m.rotation.z=-a;}},
  crack({b}){let x=-.5,y=3.3;for(let i=0;i<12;i++){const nx=x+.32*Math.sin(i*2.3)+.1,ny=y-.27,l=Math.hypot(nx-x,ny-y),m=b(0x06080a,(x+nx)/2,(y+ny)/2,-1.95,.09-.004*i,l+.06,.02,'bas');m.rotation.z=Math.atan2(nx-x,y-ny);if(i%3===1){const q=b(0x06080a,nx+.18,ny,-1.95,.03,.5,.02,'bas');q.rotation.z=.9;}x=nx;y=ny;}for(const[u,v]of[[.95,2.2],[1.15,1.3]])for(let i=0;i<4;i++)b(0xf4f4f0,u+i*.13,v+(i%2)*.05,-1.95,.05,.14,.02,'bas');},
  // where something used to be, and the wall behind it stayed clean
  patch({b}){b(0xe0d4bc,0,1.4,-1.965,1.9,2.2,.01);for(const[x,y]of[[-.7,2.35],[.7,2.35]])b(0x3a3a3e,x,y,-1.94,.06,.06,.04);b(0x8a949c,.4,.5,-1.93,.14,.14,.08);},
  drape({b}){b(0x6a4a2c,0,3,-1.86,2.9,.08,.08);for(let i=0;i<9;i++)b(i%2?0xb0543e:0xc0624a,-1.2+i*.3,1.85,-1.88+(i%2)*.06,.31,2.3,.06);},
  slate({b,y}){b(0x6a4428,0,1.9,-1.9,1.9,1.5,.08);b(0x20282e,0,1.9,-1.85,1.66,1.26,.03);for(let i=0;i<4;i++)b(0xd8e0e0,-.1-.08*(i%2),2.3-i*.26,-1.83,1.2-.25*(i%3),.035,.01);b(0xd8e0e0,.98,1.5,-1.82,.02,.9,.02);b(0xf0d070,.98,1.02,-1.8,.05,.24,.05);},
  coats({b,y,ball}){b(0x6a4428,0,2.5,-1.88,3.2,.22,.08);for(let i=0;i<6;i++){const x=-1.3+i*.52,c=[0x3a4a5a,0x6a4438,0x4a5a44,0x26303a,0x7a6a4a,0x54344a][i];y(0xb08a3c,x,2.44,-1.78,.03,.18);b(c,x,1.65,-1.7,.44,1.35-.15*(i%3),.24);for(const s of[-1,1])b(c,x+s*.25,1.75,-1.68,.12,.95,.16);if(i%2)ball(c,x,2.5,-1.66,.19,.12,.19);}},
  bag({b,y,ball,g}){const m=y(0x6a5a3a,0,.42,0,.4,1.3);m.rotation.z=Math.PI/2;for(const x of[-.4,.4]){const q=y(0x4a3a26,x,.42,0,.42,.08);q.rotation.z=Math.PI/2;}const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.04,6,16,Math.PI),pm(0x4a3a26));t.position.set(0,.76,0);g.add(t);},
  sack({b,ball,y,art}){const c=art==='coal'?0x3a342e:0xb89c70;ball(c,0,.5,0,.55,.56,.46);ball(c,0,.95,0,.28,.24,.24);y(0x8a6a3c,0,.98,0,.25,.07);ball(c,0,1.14,0,.3,.12,.26);if(art==='coal')for(let i=0;i<5;i++)ball(0x14161a,.5+.2*Math.cos(i*2),.1,.4+.2*Math.sin(i*2),.13,.1,.12);},
  // a heap of cloth, or of boots and hats
  heap({g,b,ball,art}){const C={white:[0xf0f4f6,0xdce6ea,0xe6eef0],boots:[0x4a3426,0x2c2a2c,0x6a4a34,0x3a4a5a],blankets:[0x8a5a4a,0x5a6e80,0xa89060,0x6a7a5a]}[art]||[0xd8dce0,0xc0c8d0];
    if(art==='boots'){for(let i=0;i<38;i++){const r=1.5*Math.sqrt(h1(i,1)),a=i*2.4,y=(1.55-r)*.75*h1(i,2)+.12,c=C[i%4],o=new THREE.Group();add(o,G.box,pm(c),0,0,.1,.2,.14,.5);add(o,G.box,pm(c),0,.2,-.08,.19,.4,.2);o.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.85);o.rotation.set(h1(i,3)*2-1,a,h1(i,4)*2-1);g.add(o);}return;}
    if(art==='blankets'){for(let s=0;s<3;s++)for(let i=0;i<5+s%2;i++)b(C[(i+s)%4],-1.15+s*1.15,.12+i*.22,-.9+.03*Math.sin(i*3),1,.2,.9);return;}
    for(let i=0;i<26;i++){const r=1.5*Math.sqrt(h1(i,1)),a=i*2.4,m=ball(C[i%C.length],Math.cos(a)*r,(1.6-r)*.55*h1(i,2)+.12,Math.sin(a)*r*.85,.5,.16,.34);m.rotation.set(h1(i,3)-.5,a,h1(i,4)-.5);}for(let i=0;i<7;i++){const m=b(C[i%C.length],Math.cos(i*.9)*1.2,.2+.12*(i%3),Math.sin(i*.9),.16,.1,.8);m.rotation.y=i*1.7;}},
  boot({b}){b(0x4a3426,0,.12,.15,.36,.24,.9);b(0x4a3426,0,.55,-.12,.34,.8,.38);b(0x2a1c14,0,.03,.15,.4,.06,.95);for(let i=0;i<3;i++)b(0xd8c8a0,0,.45+i*.15,.08,.22,.03,.02);},
  grave({b,y,g,art}){for(const[x,z,s]of[[0,-.6,1],[-1.4,-.7,.82],[1.4,-.7,.82]]){b(x?0x8a8680:0xa8a49c,x,.55*s,z,.8*s,1.1*s,.18);const m=y(x?0x8a8680:0xa8a49c,x,1.1*s,z,.4*s,.18);m.rotation.x=Math.PI/2;b(0x6a5240,x,.04,z+.85,.8*s,.08,1.4);}},
  mic({b,y,ball}){b(0x8a6a48,0,.25,0,1.5,.5,1);b(0x6a4e34,0,.25,.51,1.5,.08,.02);y(0x3a424a,0,1.25,.3,.03,1.5);y(0x3a424a,0,.53,.3,.22,.05);const m=y(0x20242a,0,2.05,.36,.07,.26);m.rotation.x=.9;ball(0x9aa6ae,0,2.13,.47,.1,.1,.1);},
  pews({b}){for(const z of[-1.1,.7]){b(0x7a5232,0,.6,z,3.5,.09,.62);b(0x8a5c36,0,1.1,z-.34,3.5,.95,.08);for(const x of[-1.72,1.72])b(0x6a4428,x,.7,z-.05,.1,1.4,.8);}},
  // a wheel that somebody has to turn, on a pipe
  valve({g,b,y,art}){y(0x5a6872,-1.1,1.1,-1.3,.24,2.2);y(0x5a6872,1.1,1.1,-1.3,.24,2.2);const p=y(0x5a6872,0,1.4,-1.3,.3,2.6);p.rotation.z=Math.PI/2;for(const x of[-.8,.8]){const q=y(0x8a98a4,x,1.4,-1.3,.38,.12);q.rotation.z=Math.PI/2;}const k=y(0x8a98a4,0,1.4,-.85,.09,.8);k.rotation.x=Math.PI/2;const t=new THREE.Mesh(new THREE.TorusGeometry(.78,.08,8,28),pm(0xc8382c));t.position.set(0,1.4,-.45);g.add(t);for(let i=0;i<3;i++){const m=b(0xc8382c,0,1.4,-.45,.09,1.5,.07);m.rotation.z=i*Math.PI/3;}b(0xe8e0c8,0,2.4,-1.3,.7,.7,.1);b(0xc83a2c,.08,2.45,-1.23,.03,.3,.02);},
  windlass({b,y,ball}){for(const x of[-1,1]){b(0x6a4428,x,.7,0,.18,1.4,.5);b(0x54361e,x,.08,0,.3,.16,1.4);}const m=y(0x8a5c36,0,1.05,0,.3,1.9);m.rotation.z=Math.PI/2;for(let i=0;i<9;i++){const q=y(i%2?0xd8b878:0xb89458,-.6+i*.15,1.05,0,.38,.13);q.rotation.z=Math.PI/2;}b(0x4a545e,1.2,1.3,0,.08,.6,.1);const k=y(0x8a5c36,1.4,1.56,0,.05,.4);k.rotation.z=Math.PI/2;},
  // the gun in the bow of a whaler: a long spear on a post
  lance({b,y,cone,g}){y(0x3a424a,0,.1,0,.8,.2);y(0x5a666e,0,.75,0,.24,1.3);const o=g.add(new THREE.Group())&&g.children[g.children.length-1];add(o,G.box,pm(0x46525c),0,0,-.5,.5,.44,1.5);add(o,G.box,pm(0x46525c),0,-.1,-1.4,.12,.5,.5);const r=(c,z,s,l)=>{const m=add(o,G.cyl,pm(c),0,.02,z,s,l,s);m.rotation.x=Math.PI/2;return m;};r(0x2c343c,.3,.2,.5);r(0xc8d0d6,.9,.055,2.4);const q=add(o,G.cone,pm(0xe8eef2),0,.02,2.1,.16,.6,.16);q.rotation.x=Math.PI/2;for(const s of[-1,1]){const m=add(o,G.box,pm(0xe8eef2),s*.16,.02,1.75,.05,.05,.5);m.rotation.y=s*.5;}o.position.set(0,1.55,-.3);o.rotation.x=.08;y(0xb89458,.9,.18,-.6,.5,.32);y(0xd8b878,.9,.36,-.6,.42,.08);},
  // a frame over a hole in the deck, with a rope that goes down through it
  gantry({b,y,g,art}){for(const x of[-1.3,1.3]){for(const s of[-1,1]){const m=b(0x8a5c36,x,1.6,s*.45,.16,3.3,.16);m.rotation.x=s*-.27;}b(0x5a666e,x,.3,0,.12,.12,1.7);}b(0x6a4428,0,3.15,0,3,.24,.26);const w=y(0xa87a3c,0,2.85,0,.3,.12);w.rotation.x=Math.PI/2;y(0x05080a,0,.03,0,1,.04,'bas');y(0x8a98a4,0,.02,0,1.15,.05);if(art==='hooks'){for(let i=0;i<7;i++){const x=-1.2+i*.4;y(0x8a98a4,x,2.6,0,.02,.9);const t=new THREE.Mesh(new THREE.TorusGeometry(.11,.03,6,12,4.2),pm(0xb8c4cc));t.position.set(x,2.06,0);t.rotation.z=2.6;g.add(t);}}else{y(0xd8b878,.28,1.45,0,.04,2.9);y(0xb89458,1.05,.4,.75,.34,.5);}},
  vat({g,b,y}){const c=0xb0683c;y(0x3a3430,0,.15,0,1.2,.3);for(let i=0;i<6;i++)b(i%2?0xff8a3a:0xffb450,Math.cos(i)*.8,.22,Math.sin(i)*.8,.25,.2,.25,'bas');y(c,0,1,0,1.3,1.4);for(const h of[.4,1.65])y(0x8a4e2c,0,h,0,1.36,.1);y(0xd8ecf0,0,1.68,0,1.2,.06);const p=y(0x9a7a4c,.5,2.2,.1,.05,1.5);p.rotation.z=-.3;for(let i=0;i<3;i++){const s=glow(0xe8f4f8,2,.3);g.add(s);turners.push(()=>{const u=(time*.22+i/3)%1;s.position.set(.3*Math.sin(i*3+u*3),1.8+u*1.7,0);s.material.opacity=.32*(1-u);});}},
  // a diving bell, much too big
  bell({g,b,y,ball}){const q=[[.1,7.6],[.9,7.5],[1.5,6.9],[1.75,5.8],[1.85,3],[2.1,1.2],[2.6,.5]].map(([r,h])=>new THREE.Vector2(r*.74,h*.9)),m=new THREE.Mesh(new THREE.LatheGeometry(q,24),pm(0x8a7040));m.material.side=THREE.DoubleSide;g.add(m);for(const h of[1.2,3,5.3])y(0xb89448,0,h*.9,0,1.5,.12);for(let i=0;i<8;i++){const a=i*TAU/8+.39,o=y(0xffe2a0,Math.sin(a)*1.34,3.7,Math.cos(a)*1.34,.26,.16,'bas');o.rotation.set(Math.PI/2,0,-a,'YXZ');o.rotation.y=a;o.rotation.z=0;}const s=glow(0xffd890,7,.6);s.position.set(0,3.7,1.2);g.add(s);b(0xe8e0c8,0,5.5,1.28,1.2,.3,.05);},
  coldbox({b,y}){b(0xe8f0f4,0,.55,0,1.7,1.1,1);b(0xc8d8e0,0,1.13,0,1.76,.12,1.06);b(0xc8302c,0,.6,.52,.5,.16,.02);b(0xc8302c,0,.6,.52,.16,.5,.02);b(0x8a98a4,0,1.24,0,.5,.06,.12);b(0x8a98a4,0,1.02,.54,.2,.16,.06);},
  cake({g,b,y}){for(const x of[-.6,.6])for(const z of[-.5,.5])b(0x6a4428,x,.42,z,.08,.84,.08);b(0x8a5c36,0,.87,0,1.5,.07,1.25);y(0xe8eef0,0,.93,0,.56,.04);y(0xf8e0e4,0,1.1,0,.42,.3);y(0xffffff,0,1.27,0,.44,.06);for(let i=0;i<7;i++){const a=i*TAU/7;add(g,G.ball,pm(0xc8304e),Math.cos(a)*.32,1.34,Math.sin(a)*.32,.06,.06,.06);}add(g,G.ball,lam(0xbfe8ff,{transparent:true,opacity:.2,depthWrite:false}),0,1,0,.62,.66,.62);},
  // rows of little bottles: blue glass, or brown with paper labels
  bottles({b,y,art}){
    const blue=art!=='brown';b(0xc8d0d4,0,1.3,-1.86,2.7,2.5,.06);for(const x of[-1.35,1.35])b(0xe4eaec,x,1.3,-1.6,.08,2.5,.56);for(let r=0;r<5;r++)b(0xe4eaec,0,.12+r*.6,-1.6,2.7,.06,.56);
    for(let r=0;r<4;r++)for(let i=0;i<9;i++){const q=(r*5+i*3)%7;if(!blue&&q===2)continue;const x=-1.14+i*.285,h=blue?.26:.24+.05*(q%3),yy=.15+r*.6,c=blue?(q%3?0x2f8fd8:0x4fb0f0):q%2?0x6a3c1c:0x7e4a22;y(c,x,yy+h/2,-1.5,.085,h);y(c,x,yy+h+.05,-1.5,.035,.1);y(blue?0xd8c8a0:0x2a2622,x,yy+h+.12,-1.5,.042,.05);if(!blue)b(0xe8dfc8,x,yy+h*.45,-1.41,.12,.12,.02);}
  },
  // a printed page, pinned to the wall
  leaflet({b}){b(0xf4efe0,0,1.75,-1.94,1.3,1.8,.03);b(0x2f6a8a,0,2.45,-1.92,1.1,.24,.02);b(0xa8cfe0,0,2,-1.92,1.1,.5,.02);b(0xf0d8c0,-.1,1.98,-1.905,.3,.2,.02);b(0xffffff,.1,1.88,-1.905,.66,.14,.02);for(let i=0;i<8;i++)b(0x5a6068,-.05*(i%3),1.62-i*.085,-1.92,1-.1*(i%3),.03,.02);for(const x of[-.55,.55])b(0xc8402c,x,2.58,-1.91,.07,.07,.05);},
  // a door with planks nailed over it
  boarded({b,y}){b(0x3a4650,0,1.35,-1.94,2,2.7,.06);b(0x8a98a4,0,1.3,-1.9,1.7,2.55,.06);for(const[yy,t,w]of[[.55,.1,2.5],[1.15,-.14,2.6],[1.7,.06,2.4],[2.2,-.08,2.5]]){const o=b(0x8a6238,0,yy,-1.8,w,.26,.07);o.rotation.z=t;for(const x of[-1,-.86,.86,1]){const n=b(0x20242a,x,yy+Math.sin(t)*x,-1.75,.05,.05,.03);n.rotation.z=.6;}}},
  shelf({b,y,art}){for(const h of[1.3,2.1]){b(0x8a5c36,0,h,-1.75,1.9,.07,.5);for(const x of[-.7,.7])b(0x5a3a22,x,h-.14,-1.85,.06,.22,.3);}for(let i=0;i<4;i++)y([0x6aa0c8,0xd8c8a0,0xc86a4a,0xe8eef0][i],-.65+i*.42,1.47,-1.72,.1,.26);b(0xa84a3a,-.3,2.27,-1.72,.5,.28,.3);b(0xd8c8a0,.5,2.2,-1.72,.3,.16,.3);},
  grate({g,b}){b(0x3a444e,0,1.6,-1.9,2.5,1.9,.14);b(0xff9a4a,0,1.6,-1.84,2.2,1.6,.02,'bas');for(let i=0;i<9;i++)b(0x2c343c,-1+i*.25,1.6,-1.8,.07,1.65,.08);for(const h of[1.1,2.1])b(0x2c343c,0,h,-1.79,2.3,.07,.08);const s=glow(0xffb060,4.6,.6);s.position.set(0,1.6,-1.2);g.add(s);throbOf(s,.5,.12,1.9);},
  bundle({b,ball}){ball(0x2f6ac8,0,.22,0,.55,.2,.42);b(0x3a78d4,0,.36,0,.8,.12,.55);b(0x2a5cae,0,.46,.02,.7,.1,.48);ball(0x5a6068,-.9,.18,-.4,.5,.3,.4);ball(0x6a7078,.8,.14,-.6,.4,.22,.36);},
  // barrels of oil, standing and lying. art full: a gold light comes out round the lids
  barrels({g,b,y,art}){const c=[0x7a5030,0x6a4428,0x86582f],one=(x,z,k,h0=0)=>{for(const[h,s]of[[.16,.5],[.5,.56],[.84,.5]])y(c[k%3],x,h0+h*1.35,z,s,.46);for(const h of[.1,.46,.9,1.26])y(0x3a444e,x,h0+h,z,h>.2&&h<1?.575:.52,.07);y(art==='full'?0xffd070:0x4a3020,x,h0+1.34,z,.44,.05,art==='full'?'bas':'');if(art==='full')y(0x6a4428,x,h0+1.37,z,.38,.05);};
    one(-1.25,-1.3,0);one(-.05,-1.35,1);one(1.2,-1.25,2);one(-.65,-.45,2);one(.6,-1.3,0,1.38);for(const[x,z,r]of[[1,.1,.25]]){const m=y(c[1],x,.52,z,.52,1.3);m.rotation.set(0,r,Math.PI/2);for(const s of[-.45,0,.45]){const q=y(0x3a444e,x+s*Math.cos(r),.52,z-s*Math.sin(r),.56,.07);q.rotation.set(0,r,Math.PI/2);}}
    if(art==='full'){const s=glow(0xffc860,5,.5);s.position.set(0,1.5,-.9);g.add(s);throbOf(s,.45,.08,1.3);}},
  // fishing nets, hung over a rail to dry, with floats on them
  nets({g,b,y,ball}){for(const x of[-1.6,1.6]){b(0x6a4a2c,x,1.15,-1.55,.12,2.3,.12);b(0x6a4a2c,x,.05,-1.3,.14,.1,1);}const r=y(0x8a623c,0,2.25,-1.55,.07,3.5);r.rotation.z=Math.PI/2;
    for(let i=0;i<17;i++){const x=-1.5+i*.1875,low=.35+.28*Math.abs(Math.sin(i*.9));const m=b(0x8fa890,x,(2.25+low)/2,-1.42+.05*Math.sin(i),.03,2.25-low,.03);m.rotation.z=.05*Math.sin(i*2);}for(let r=0;r<9;r++)for(let i=0;i<8;i++){const x=-1.32+i*.375,h=2.1-r*.2-.07*Math.abs(Math.sin(i*1.3));const m=b(0x8fa890,x,h,-1.4,.39,.025,.025);m.rotation.z=.18*(i%2?1:-1);}
    for(let i=0;i<7;i++)ball([0xd8743a,0xe8d8b0][i%2],-1.35+i*.45,.5+.2*Math.abs(Math.sin(i*2)),-1.3,.14,.14,.14);ball(0x7a937c,.3,.16,-.5,1.1,.2,.55);ball(0x8fa890,.05,.3,-.55,.7,.18,.4);ball(0xd8743a,.8,.34,-.3,.14,.14,.14);ball(0xe8d8b0,-.5,.34,-.3,.14,.14,.14);},
  // sacks of flour, one on top of the other
  sacks({b,ball}){const one=(x,h,z,r)=>{const m=ball(0xe4d8bc,x,h,z,.66,.27,.45);m.rotation.y=r;const q=b(0xb89c70,x+.56*Math.cos(r),h+.06,z-.56*Math.sin(r),.16,.14,.3);q.rotation.y=r;const k=b(0x4a6a8a,x,h+.245,z,.3,.03,.2);k.rotation.y=r;};one(-.95,.26,-1.25,.1);one(.5,.26,-1.3,-.12);one(-.2,.72,-1.3,.05);one(1.1,.72,-1.25,.2);one(.4,1.16,-1.3,-.08);one(-1,.26,-.35,.5);ball(0xf4ecd8,.3,.02,-.4,.5,.03,.35);},
  // shelves of bowls that do not match
  bowls({b,y}){b(0x5a3a22,0,1.5,-1.9,3.5,2.6,.08);for(const x of[-1.75,1.75])b(0x7a5232,x,1.5,-1.66,.09,2.6,.52);for(let r=0;r<4;r++){b(0x8a5c36,0,.3+r*.74,-1.66,3.5,.07,.52);if(r<3)for(let i=0;i<5;i++){const c=[0x5a86a8,0xe8e0cc,0xb0543e,0x7a9a6a,0xd8a848,0x8a6a9a,0xf0ece0][(i*3+r*4)%7],x=-1.36+i*.68,n=1+(i+r*2)%3;for(let k=0;k<n;k++){const h=.4+r*.74+k*.13;y(c,x,h,-1.62,.17,.08);y(c,x,h+.09,-1.62,.26,.1);}y(0x2c2018,x,.4+r*.74+(n-1)*.13+.145,-1.62,.22,.01);}}},
  // two tall windows of blue glass, with a light behind them
  blueglass({g,b}){const c=[0x1f6ad0,0x3f9af0,0x1a4a9a,0x5fc0f4,0x2f7ae0];for(const x of[-1,1]){b(0x3a464e,x,1.9,-1.9,1.5,3.3,.12);for(let r=0;r<8;r++)for(let i=0;i<3;i++)b(c[(r*2+i*3+(x>0?1:0))%5],x+(i-1)*.43,.52+r*.395,-1.83,.38,.35,.02,'bas');b(0xffd070,x,2.9,-1.815,.3,.3,.02,'bas');const s=glow(0x4f9aff,4,.5);s.position.set(x,1.9,-1.4);g.add(s);}poolOf(g,0x3f7af0,5,.35);},
  // what has come down from a roof of ice, no higher than a person's knee or chest
  icerocks({g}){for(const[x,y,z,w,h,d,r,t]of[[-.35,.5,-.5,.95,.62,.8,.4,.12],[.85,.36,.1,.7,.46,.62,1.2,-.2],[-1.1,.24,.75,.5,.32,.44,.8,.3],[.2,.2,1.05,.42,.26,.36,.2,.1],[.35,1.02,-.75,.5,.36,.44,.9,.35],[1.45,.16,-1,.34,.22,.3,.5,.2],[-1.5,.14,-.5,.26,.18,.24,.1,.4]]){const m=add(g,iceChunk(),ICEFALL,x,y,z,w,h,d);m.rotation.set(0,r,t);}},
  // rings of colored paper between two posts, and a cake is best next to it
  paperchain({b,y,g}){for(const s of[-1,1]){y(0x6a4428,s*1.7,1.5,0,.05,3);}for(const h of[0,.5])for(let i=0;i<16;i++){const u=(i+.5)/16,m=new THREE.Mesh(new THREE.TorusGeometry(.14,.035,5,12),pm([0xd84a3a,0xf0c040,0x3f9a5a,0x3a7ad0,0xe878a8][(i+(h?2:0))%5]));m.position.set(-1.7+u*3.4,2.9-h-Math.sin(u*Math.PI)*.45,0);m.rotation.y=i%2?1.2:.3;g.add(m);}},
  shrine({g,b,y,ball}){b(0x5a4636,0,.5,-.2,1.5,1,.9);b(0xa87a4c,0,1.03,-.2,1.6,.07,1);b(0xd9b04a,0,1.22,-.2,.34,.3,.3);b(0xd9b04a,0,1.45,-.2,.16,.2,.16);y(0xb08a3c,.5,1.14,0,.1,.16);y(0xb08a3c,-.45,1.2,-.3,.07,.28);}
};
const ICE=new THREE.MeshLambertMaterial({color:0xc8eef8,emissive:0x2a5a6a,transparent:true,opacity:.82});
const h1=(i,n)=>{const v=Math.sin(i*12.99+n*78.2)*43758.5;return v-Math.floor(v);},throbOf=(s,mid,by,sp)=>turners.push(()=>{s.material.opacity=mid+by*Math.sin(time*sp+s.id);});
// the light that a lamp throws on the floor around it
const poolOf=(g,c,size,op)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:glowTex,color:c,blending:THREE.AdditiveBlending,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.03;g.add(m);};
let windowBehind=false; // whether the window that is being made has the world outside behind it, instead of a wall
function thing(g,place,name,art,b,y){
  windowBehind=place==='pane'&&placeK>=0&&windowsHere().some(w=>w.z*map.W+w.x===placeK);
  const shape=G0=>(c,x,yy,z,w,h,d,k)=>add(g,G0,pm(c,k),x,yy,z,w,h,d);THINGS[place]({g,b,y,name,art:[].concat(art||[])[0]||'',ball:shape(G.ball),cone:shape(G.cone)});
}
