// Port Titan arcade cabinets. Plain script for three.js r128; needs BufferGeometryUtils.
// ARCADE.build(kind) returns a group: front along +Z, centred, standing on the ground, 2.2 high for an upright (the table is 1).
// Every cabinet has the same named materials, so a picture made for one upright fits all three:
//   side_art  both side panels (nodes side_left and side_right). Uprights: 1 wide by 2 high. Table: 5 wide by 4 high.
//   marquee   the lit sign (4 by 1), screen (4 by 3), trim (the coloured edge), cabinet, metal and glow.
const ARCADE=(()=>{
let Q=1; // how round the round parts are: ARCADE.build(kind, .5) has half the sides
const N=n=>Math.max(6,Math.round(n*Q));
const T=THREE,V=(x,y)=>new T.Vector2(x,y);
const FRAME={upright:[1.1,2.2],table:[1.1,.88]};
function mats(trim){const S=(name,o)=>Object.assign(new T.MeshStandardMaterial(o),{name});return{
  side_art:S('side_art',{color:0xffffff,roughness:.45,metalness:0}),
  marquee:S('marquee',{color:0x4a4a4a,emissive:0xffffff,emissiveIntensity:.75,roughness:.4,metalness:0}),
  screen:S('screen',{color:0x222222,emissive:0xffffff,emissiveIntensity:1,roughness:.15,metalness:0}),
  trim:S('trim',{color:trim,roughness:.35,metalness:0}),
  cabinet:S('cabinet',{color:0xffffff,vertexColors:true,roughness:.5,metalness:.05}),
  metal:S('metal',{color:0xb4bac4,roughness:.32,metalness:.3}),
  glow:S('glow',{color:0xffffff,vertexColors:true,emissive:0xb01808,emissiveIntensity:.55,roughness:.4,metalness:0})};}
class Kit{
  constructor(trim){this.m=mats(trim);this.parts={};this.root=new T.Group();}
  // puts a geometry in a part; at is the matrix that places it
  put(part,g,at,color){g=g.index?g.toNonIndexed():g;if(at)g.applyMatrix4(at);
    if(part==='cabinet'||part==='glow'){const c=new T.Color(color==null?0x17181d:color).convertSRGBToLinear(),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));}
    for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
    (this.parts[part]=this.parts[part]||[]).push(g);}
  done(name){let low=1;for(const l of Object.values(this.parts))for(const g of l){g.computeBoundingBox();low=Math.min(low,g.boundingBox.min.y);}for(const l of Object.values(this.parts))for(const g of l)g.translate(0,-low,0);for(const[p,l]of Object.entries(this.parts)){let g=T.BufferGeometryUtils.mergeBufferGeometries(l);if(!['side_left','side_right','marquee','screen'].includes(p))g.deleteAttribute('uv');g=T.BufferGeometryUtils.mergeVertices(g,1e-5);
      const m=new T.Mesh(g,this.m[p.startsWith('side_')?'side_art':p]);m.name=p;this.root.add(m);}
    this.root.name=name;this.root.userData={frame:this.frame};return this.root;}
}
const M=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
const mul=(a,b)=>a.clone().multiply(b);
// a box with its long edges cut, so that they catch the light
function box(w,h,d,b=.008){b=Math.min(b,w/3,h/3,d/3);const x=w/2-b,y=h/2-b,s=new T.Shape([V(-x,-y),V(x,-y),V(x,y),V(-x,y)]);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:1});g.translate(0,0,-d/2+b);return g;}
const cyl=(r,r2,h,n=20)=>new T.CylinderGeometry(r,r2,h,N(n));
// outline with rounded corners. Points are [z, y, radius]
function outline(pts){const s=new T.Shape(),n=pts.length;pts.forEach((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],P=V(p[0],p[1]),A=V(a[0],a[1]).sub(P),B=V(b[0],b[1]).sub(P),r=p[2]||0,la=Math.min(r,A.length()*.49),lb=Math.min(r,B.length()*.49),s0=P.clone().add(A.setLength(la||1e-6)),s1=P.clone().add(B.setLength(lb||1e-6));
    i?s.lineTo(s0.x,s0.y):s.moveTo(s0.x,s0.y);if(r)s.quadraticCurveTo(P.x,P.y,s1.x,s1.y);});s.closePath();return s;}
// the same outline, straight, moved inward by d (points run anticlockwise)
function inset(pts,d){const n=pts.length;return pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],u=V(p[0]-a[0],p[1]-a[1]).normalize(),v=V(b[0]-p[0],b[1]-p[1]).normalize(),n1=V(-u.y,u.x),n2=V(-v.y,v.x),k=d/(1+n1.dot(n2));return[p[0]+(n1.x+n2.x)*k,p[1]+(n1.y+n2.y)*k];});}
// swaps the shared edge of two triangles wherever that makes them less thin: long slivers leave specks in a picture
function fatten(ix,P){const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),ang=(o,a,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1]);};
  for(let i=0;i<ix.length;i+=3)if(cr(P(ix[i]),P(ix[i+1]),P(ix[i+2]))<0)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
  for(let turn=0,more=true;more&&turn<200;turn++){more=false;const E=new Map();for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++)E.set(ix[i+j]+','+ix[i+(j+1)%3],[i,ix[i+(j+2)%3]]);const used=new Set();
    for(const[k,[t,c]]of E){const[a,b]=k.split(',').map(Number),o=E.get(b+','+a);if(!o||used.has(t)||used.has(o[0]))continue;const d=o[1],A=P(a),B=P(b),C=P(c),D=P(d);
      if(ang(C,A,B)+ang(D,A,B)>Math.PI+1e-6&&cr(D,B,C)>1e-12&&cr(C,A,D)>1e-12){ix.splice(t,3,d,b,c);ix.splice(o[0],3,c,a,d);used.add(t);used.add(o[0]);more=true;}}}
  return ix;}
// flat shape in the z,y plane, facing +X or -X, with the art laid over it
function cap(shape,x,dir,frame,y0=0){let c=shape.getPoints(10);c=c.filter((q,i)=>q.distanceTo(c[(i+1)%c.length])>1e-4);const g=new T.ShapeGeometry(new T.Shape(c)),p=g.attributes.position,n=p.count,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);
  for(let i=0;i<n;i++){const z=p.getX(i),y=p.getY(i);P.set([x,y,z],i*3);N[i*3]=dir;U.set([.5-dir*z/frame[0],(y-y0)/frame[1]],i*2);}
  const ix=fatten([...g.index.array],i=>[p.getX(i),p.getY(i)]);for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i],ix[i+1],ix[i+2]],cr=(P[b*3+1]-P[a*3+1])*(P[c*3+2]-P[a*3+2])-(P[b*3+2]-P[a*3+2])*(P[c*3+1]-P[a*3+1]);if(cr*dir<0){ix[i+1]=c;ix[i+2]=b;}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('uv',new T.BufferAttribute(U,2));o.setIndex(ix);return o;}
// rounded strip along the edge of a side panel
function edging(shape,x0,x1,out){let c=shape.getPoints(10);c=c.filter((p,i)=>p.distanceTo(c[(i+1)%c.length])>1e-4);const n=c.length;
  const nr=c.map((p,i)=>{const a=c[(i+n-1)%n],b=c[(i+1)%n],u=p.clone().sub(a).normalize(),v=b.clone().sub(p).normalize(),m=V(u.y+v.y,-u.x-v.x);return m.multiplyScalar(1/Math.max(.4,(1+u.dot(v))));});
  const w=x1-x0,ring=[[x0,0],[x0+w*.12,out*.8],[x0+w*.5,out*1.15],[x1-w*.12,out*.8],[x1,0]],pos=[],idx=[],k=ring.length;
  for(let i=0;i<n;i++)for(const[x,o]of ring)pos.push(x,c[i].y+nr[i].y*o,c[i].x+nr[i].x*o);
  for(let i=0;i<n;i++)for(let j=0;j<k-1;j++){const a=i*k+j,b=((i+1)%n)*k+j;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*k*2),2));
  // outward?
  const q=g.attributes.normal,i=2;if(q.getY(i)*nr[0].y+q.getZ(i)*nr[0].x<0){const r=g.index.array;for(let t=0;t<r.length;t+=3){const s=r[t+1];r[t+1]=r[t+2];r[t+2]=s;}g.computeVertexNormals();}return g;}
function rrect(w,h,r){const x=w/2,y=h/2;return outline([[-x,-y,r],[x,-y,r],[x,y,r],[-x,y,r]]);}
function plate(w,h,r,d,b=.006){const g=new T.ExtrudeGeometry(rrect(w-2*b,h-2*b,r),{depth:d-b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5});return g;}
// frame: a plate with a hole
function frame(w,h,iw,ih,d,r=.02,off=0){const s=rrect(w,h,r),i=rrect(iw,ih,.015).getPoints(4).map(p=>V(p.x,p.y+off));s.holes.push(new T.Path(i.reverse()));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.005,bevelSize:.004,bevelSegments:1,curveSegments:4});}
// a slightly domed picture
function dome(w,h,b){const g=new T.PlaneGeometry(w,h,10,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/w*2,y=p.getY(i)/h*2;p.setZ(i,b*(1-x*x*.5-y*y*.5));}g.computeVertexNormals();return g;}
// frame of reference of the panel between two points of the side: x across, y up along it, z out of it
function on(a,b){const v=V(b[0]-a[0],b[1]-a[1]),L=v.length();v.divideScalar(L);const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,v.y,v.x),Z=X.clone().cross(Y);return{L,at:new T.Matrix4().makeBasis(X,Y,Z).setPosition(0,(a[1]+b[1])/2,(a[0]+b[0])/2)};}
const RED=0xe0262e,YEL=0xffc21a,BLU=0x2a7bff,GRN=0x22b455,WHT=0xf2f2ee,BLK=0x101115;
const UP=M(0,0,0,Math.PI/2);// turns a cylinder's axis out of its panel
function button(k,at,x,y,c,r=.024){const p=mul(at,M(x,y,0));k.put('cabinet',cyl(r*1.25,r*1.35,.014,18),mul(p,mul(M(0,0,.005),UP)),0x08080a);k.put('cabinet',cyl(r*.86,r*.95,.026,18),mul(p,mul(M(0,0,.013),UP)),c);}
function stick(k,at,x,y,c,s=1){const p=mul(at,M(x,y,0));k.put('cabinet',cyl(.05*s,.056*s,.01,24),mul(p,mul(M(0,0,.004),UP)),0x08080a);k.put('metal',cyl(.009*s,.011*s,.12*s,10),mul(p,mul(M(0,0,.06*s),UP)));k.put('cabinet',new T.SphereGeometry(.034*s,N(18),N(12)),mul(p,M(0,0,.13*s)),c);}
function coinDoor(k,at,w=.36,h=.44){k.put('metal',frame(w,h,w-.05,h-.05,.008,.02),mul(at,M(0,0,.002)));k.put('cabinet',plate(w-.05,h-.05,.012,.012),at,0x24262d);
  for(const s of[-1,1]){const x=s*w*.2;k.put('cabinet',plate(.09,.12,.012,.02),mul(at,M(x,h*.2,.008)),0x0c0d10);k.put('glow',box(.055,.07,.012),mul(at,M(x,h*.21,.03)),0xe02818);k.put('metal',box(.008,.05,.006,.002),mul(at,M(x,h*.21,.038)));
    k.put('cabinet',plate(.09,.09,.01,.014),mul(at,M(x,-h*.19,.008)),0x0c0d10);k.put('metal',box(.07,.05,.006,.002),mul(at,M(x,-h*.175,.024,-.3)));}
  k.put('metal',cyl(.016,.016,.02,14),mul(at,mul(M(0,h*.01,.018),UP)));}
function grille(k,at,w,n=5,gap=.022){for(let i=0;i<n;i++)k.put('cabinet',box(w,.009,.008,.003),mul(at,M(0,(i-(n-1)/2)*gap,.003)),0x3a3d47);}
function picture(k,at,w,h,W,H,off=0){k.put('cabinet',frame(W,H,w,h,.022,.012,off),at,0x0b0c0f);k.put('screen',dome(w+.012,h+.012,.02),mul(at,M(0,off,.002)));}
function sign(k,at,w,h){k.put('marquee',dome(w,h,.012),mul(at,M(0,0,.022)));for(const s of[-1,1])k.put('metal',box(w+.004,.022,.034,.006),mul(at,M(0,s*(h/2+.004),.018)));}
// two side panels and the body between them
function shell(k,pts,w,{t=.045,d=.05,body=0x17181d}={}){k.frame='upright';const s=outline(pts),x=w/2;
  for(const[dir,n]of[[-1,'side_left'],[1,'side_right']]){k.put(n,cap(s,dir*x,dir,FRAME.upright));k.put('cabinet',cap(s,dir*(x-t),-dir,FRAME.upright),null,0x101115);const a=[dir*x,dir*(x-t)].sort((a,b)=>a-b);k.put('trim',edging(s,a[0],a[1],.012));}
  const q=inset(pts,d),g=new T.ExtrudeGeometry(new T.Shape(q.map(p=>V(p[0],p[1]))),{depth:w-2*t,bevelEnabled:false});
  // the shape lies in x,y with depth along z: turn it so that x becomes z
  g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(-1,0,0)).setPosition(w/2-t,0,0));k.put('cabinet',g,null,body);
  for(const X of[-1,1])for(const z of[-.42,.3])k.put('metal',cyl(.03,.035,.05,12),M(X*(x-.1),.024,z));return q;}
function back(k,q,i,j,w){const f=on(q[i],q[j]);k.put('cabinet',plate(w*.72,1,.02,.01),mul(f.at,M(0,-.2,0)),0x22242b);for(let r=0;r<6;r++)k.put('cabinet',box(w*.45,.014,.01,.003),mul(f.at,M(0,.12-r*.035,.012)),0x050506);k.put('metal',cyl(.014,.014,.02,12),mul(f.at,mul(M(w*.3,-.2,.014),UP)));}
// ---- the four cabinets ----
function classic(){const k=new Kit(0xffc21a),w=.84,
  p=[[-.55,0,.03],[.4,0,.03],[.4,.98,.05],[.53,1.06,.05],[.53,1.17,.05],[.2,1.29,.06],[.05,1.83,.05],[.37,1.9,.05],[.33,2.2,.05],[-.36,2.2,.09],[-.55,2.02,.09]],q=shell(k,p,w),i=w-.09;
  coinDoor(k,mul(on(q[1],q[2]).at,M(0,.0,0)));
  const c=on(q[4],q[5]),a=mul(c.at,M(0,0,0));k.put('cabinet',box(i,c.L,.02),mul(a,M(0,0,.004)),0x24262f);const C=mul(a,M(0,0,.014));
  stick(k,C,-.2,-.01,RED);button(k,C,.06,-.03,YEL);button(k,C,.15,.0,YEL);button(k,C,.24,.01,RED);button(k,C,-.03,.1,WHT,.014);button(k,C,.03,.1,WHT,.014);
  const s=on(q[5],q[6]);picture(k,s.at,.6,.45,i,s.L);
  grille(k,on(q[6],q[7]).at,.42);sign(k,on(q[7],q[8]).at,i,.2);back(k,q,10,0,w);return k.done('arcade_classic');}
function duo(){const k=new Kit(0x22c8ff),w=1.12,
  p=[[-.55,0,.03],[.37,0,.05],[.41,.9,.12],[.48,1.02,.08],[.44,1.14,.05],[.12,1.26,.08],[-.04,1.79,.1],[.36,1.84,.09],[.38,2.2,.08],[-.4,2.2,.16],[-.55,1.95,.16]],q=shell(k,p,w),i=w-.09;
  const f=on(q[1],q[2]);coinDoor(k,mul(f.at,M(0,-.02,0)),.44,.46);
  // a deck wider than the cabinet
  const a=M(0,1.2,.36,-Math.PI/2+.2),W=1.42,D=.5,deck=outline([[-W/2+.1,-D/2,.1],[W/2-.1,-D/2,.1],[W/2,.02,.12],[w/2+.012,D/2,.02],[-w/2-.012,D/2,.02],[-W/2,.02,.12]]);
  const E=(d,b)=>new T.ExtrudeGeometry(deck,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});
  k.put('cabinet',E(.085,.012),mul(a,M(0,0,-.05)),0x1d1f27);k.put('trim',E(.018,.016),mul(a,M(0,0,-.016)));const C=mul(a,M(0,0,.048));
  for(const s of[-1,1]){const x=s*.34,c=s<0?RED:BLU;stick(k,C,x-.19,-.02,c);for(let n=0;n<6;n++)button(k,C,x-.05+(n%3)*.085,-.075+(n/3|0)*.085+[0,.022,.016][n%3],n<3?c:WHT,.025);button(k,C,s*.05,.15,c,.015);}
  const s=on(q[5],q[6]);picture(k,s.at,.68,.5,i,s.L);
  const g=on(q[6],q[7]).at;for(const x of[-.27,.27])grille(k,mul(g,M(x,0,0)),.3);sign(k,on(q[7],q[8]).at,i,.255);back(k,q,10,0,w);return k.done('arcade_duo');}
function racer(){const k=new Kit(0xff3b30),w=.92,
  p=[[-.55,0,.03],[.55,0,.06],[.55,.14,.08],[.38,.27,.14],[.38,.92,.12],[.48,1.06,.1],[.4,1.24,.09],[.12,1.33,.08],[-.02,1.82,.12],[.24,1.92,.08],[.12,2.2,.12],[-.3,2.2,.2],[-.55,1.8,.35]],q=shell(k,p,w),i=w-.09;
  coinDoor(k,mul(on(q[3],q[4]).at,M(0,-.0,0)),.36,.36);
  // pedals on the sloping foot
  const pf=on(q[2],q[3]),P=pf.at;k.put('cabinet',box(i,pf.L*.96,.012),mul(P,M(0,0,.004)),0x2a2c34);for(const[x,h,W]of[[-.13,.13,.11],[.13,.17,.075]]){k.put('metal',box(W,h,.018,.006),mul(P,M(x,.01,.07,.18)));for(let n=0;n<3;n++)k.put('cabinet',box(W*.8,.012,.01,.003),mul(P,M(x,.01-.04+n*.04,.081+(n-1)*-.007,.18)),0x0a0a0c);k.put('metal',cyl(.012,.012,.07,10),mul(P,mul(M(x,.02,.035),UP)));}
  // dash, wheel and shifter
  const d=on(q[5],q[6]),A=d.at;k.put('cabinet',box(i,d.L,.02),mul(A,M(0,0,.004)),0x24262f);
  const wh=M(0,1.2,.47,-.42);k.put('cabinet',cyl(.045,.06,.16,20),mul(wh,mul(M(0,0,-.07),UP)),0x0c0d10);k.put('cabinet',new T.TorusGeometry(.175,.021,N(12),N(40)),wh,0x121317);
  k.put('metal',cyl(.05,.056,.02,24),mul(wh,mul(M(0,0,.012),UP)));k.put('trim',cyl(.036,.04,.014,24),mul(wh,mul(M(0,0,.026),UP)));for(const r of[0,Math.PI,-Math.PI/2])k.put('metal',box(.14,.034,.012,.004),mul(wh,mul(M(0,0,0,0,0,r),M(.105,0,0))));
  k.put('trim',new T.TorusGeometry(.176,.0225,N(12),6,.24),mul(wh,M(0,0,0,0,0,Math.PI/2-.12)));
  const t=on(q[6],q[7]),D=t.at;k.put('cabinet',box(i,t.L,.02),mul(D,M(0,0,.004)),0x24262f);
  const S=mul(D,M(.33,-.02,.012));k.put('metal',box(.09,.15,.008,.003),S);k.put('cabinet',box(.02,.11,.01,.002),S,0x050506);k.put('metal',cyl(.009,.011,.15,10),mul(S,mul(M(0,.02,.07,-.25),UP)));k.put('cabinet',new T.SphereGeometry(.034,N(18),N(12)),mul(S,M(0,.04,.15)),RED);
  button(k,D,-.33,.03,GRN,.024);button(k,D,-.33,-.05,YEL,.024);
  const s=on(q[7],q[8]);picture(k,s.at,.6,.45,i,s.L);grille(k,on(q[8],q[9]).at,.5,4);const m=on(q[9],q[10]);sign(k,m.at,i,.205);back(k,q,12,0,w);return k.done('arcade_racer');}
function table(){const k=new Kit(0xff7a1a),w=.74,D=1.02,H=.88;k.frame='table';
  const p=[[-.42,.05,.03],[.42,.05,.03],[D/2,.36,.05],[D/2,H,.02],[-D/2,H,.02],[-D/2,.36,.05]],s=outline(p),x=w/2,t=.045;
  for(const[dir,n]of[[-1,'side_left'],[1,'side_right']]){k.put(n,cap(s,dir*x,dir,FRAME.table,.02));const a=[dir*x,dir*(x-t)].sort((a,b)=>a-b);k.put('cabinet',cap(s,dir*(x-t),-dir,FRAME.table),null,0x101115);k.put('trim',edging(s,a[0],a[1],.012));}
  const q=inset(p,.03),g=new T.ExtrudeGeometry(new T.Shape(q.map(v=>V(v[0],v[1]))),{depth:w-2*t,bevelEnabled:false});g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(-1,0,0)).setPosition(w/2-t,0,0));k.put('cabinet',g);
  for(const X of[-1,1])for(const z of[-1,1])k.put('metal',cyl(.035,.045,.09,14),M(X*.27,.045,z*.34));
  // the table top: a rim, dark glass, the picture under it and four clips
  const flat=(y,r=0)=>M(0,y,0,-Math.PI/2,0,r),W=1.0,L=1.2;k.put('cabinet',plate(W,L,.13,.06,.012),flat(H),0x1b1c22);k.put('trim',plate(W+.02,L+.02,.14,.02,.008),flat(H+.02));
  k.put('cabinet',plate(W-.05,L-.05,.11,.012,.004),flat(H+.062),0x07080b);const y=H+.0745;
  k.put('cabinet',frame(.7,.86,.6,.8,.002,.02),flat(y-.002),0x2b2e38);k.put('screen',new T.PlaneGeometry(.8,.6),mul(flat(y+.001),M(0,0,0,0,0,Math.PI/2)));
  for(const X of[-1,1])for(const z of[-1,1]){k.put('metal',box(.018,.05,.1,.005),M(X*(W/2+.012),H+.045,z*.38));k.put('metal',box(.045,.01,.1,.004),M(X*(W/2-.008),H+.074,z*.38));}
  // controls at both ends
  for(const r of[0,Math.PI]){const R=M(0,0,0,0,r),sh=outline([[D/2-.04,.56,.01],[D/2+.06,.56,.05],[D/2+.33,.68,.05],[D/2+.31,.755,.03],[D/2+.06,.85,.01],[D/2-.04,.85,.01]]),b=new T.ExtrudeGeometry(sh,{depth:.62,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelSegments:2,curveSegments:5});
    b.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(-1,0,0)).setPosition(.31,0,0));k.put('cabinet',b,R,0x24262f);
    const c=on([D/2+.31,.755],[D/2+.06,.85]),C=mul(R,mul(c.at,M(0,-.015,.006)));stick(k,C,-.17,0,r?BLU:RED,.8);button(k,C,.05,-.01,r?BLU:RED,.022);button(k,C,.13,.01,r?BLU:RED,.022);button(k,C,.23,.01,WHT,.014);}
  coinDoor(k,M(0,.45,D/2-.03).multiply(M(0,0,0)),.3,.26);return k.done('arcade_table');}
// Readies a dressed cabinet for GLTFExporter: glTF counts a picture from its top, so that an ordinary PNG can replace one with no turning over.
function forFile(root){const seen=new Set();root.traverse(o=>{if(!o.isMesh)return;const u=o.geometry.attributes.uv;if(u)for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));for(const t of[o.material.map,o.material.emissiveMap])if(t&&!seen.has(t)){seen.add(t);t.flipY=false;t.needsUpdate=true;}});return root;}
return{forFile,kinds:{classic,duo,racer,table},build:(n,q=1)=>{Q=q;return({classic,duo,racer,table})[n]();},FRAME};
})();
