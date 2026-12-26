// Pictures for the arcade cabinets, drawn on a canvas. Fonts: Bungee, Racing Sans One, Bangers, Russo One, Press Start 2P.
// ART.side(design,'upright'|'table'), ART.marquee(design), ART.screen(design) return a canvas. ART.sprites() returns [name, canvas] for everything that moves in the games.
const ART=(()=>{
const TAU=Math.PI*2,rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const poly=(g,p,f,s,l)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.lineJoin='round';g.stroke();}};
const disc=(g,x,y,r,f,s,l)=>{g.beginPath();g.arc(x,y,r,0,TAU);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke();}};
const oval=(g,x,y,a,b,f,s,l,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke();}};
const rr=(g,x,y,w,h,r,f,s,l)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke();}};
const at=(g,x,y,k,r,fn)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);fn();g.restore();};
function stars(g,w,h,n,c,seed=7){const R=rng(seed);g.fillStyle=c;for(let i=0;i<n;i++){const s=R()<.12?5:2.2;g.beginPath();g.arc(R()*w,R()*h,s*(.5+R()),0,TAU);g.fill();}}
// a title of one or two lines, centred on 0,0 and 1000 wide
function title(g,d){const L=d.title,sz=L.map(t=>{g.font=`300px ${d.font}`;return Math.min(d.max||330,300*960/g.measureText(t).width);}),tot=sz.reduce((a,b)=>a+b*.86,0);let y=-tot/2;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.save();g.transform(1,d.slant||0,0,1,0,0);
  L.forEach((t,i)=>{const s=sz[i];y+=s*.43;g.font=`${s}px ${d.font}`;g.strokeStyle=d.edge;g.lineWidth=44;for(let k=0;k<=22;k+=4)g.strokeText(t,k*.6,y+k);g.strokeStyle=d.rim;g.lineWidth=20;g.strokeText(t,0,y);const q=g.createLinearGradient(0,y-s*.36,0,y+s*.36);d.fill.forEach((c,j)=>q.addColorStop(j/(d.fill.length-1),c));g.fillStyle=q;g.fillText(t,0,y);y+=s*.43;});g.restore();}
const titleHeight=(g,d)=>d.title.reduce((a,t)=>{g.font=`300px ${d.font}`;return a+Math.min(d.max||330,300*960/g.measureText(t).width)*.86;},0);
// ---- heroes, each about 1000 across around 0,0 ----
const ship=(g,b='#f4efe2',a='#ff4d3d')=>{const O='#160b33';poly(g,[[-60,120],[-230,230],[-230,150],[-90,-40]],a,O,16);poly(g,[[60,120],[230,230],[230,150],[90,-40]],a,O,16);
  g.beginPath();g.moveTo(0,-330);g.bezierCurveTo(90,-200,110,20,80,190);g.lineTo(-80,190);g.bezierCurveTo(-110,20,-90,-200,0,-330);g.fillStyle=b;g.fill();g.save();g.clip();g.fillStyle='#c9bfd8';g.fillRect(20,-340,120,560);g.restore();g.strokeStyle=O;g.lineWidth=16;g.stroke();
  g.beginPath();g.moveTo(0,-190);g.bezierCurveTo(46,-120,46,-50,30,-10);g.lineTo(-30,-10);g.bezierCurveTo(-46,-50,-46,-120,0,-190);g.fillStyle='#38c6ff';g.fill();g.stroke();g.fillStyle='#d8f6ff';g.fillRect(-16,-120,12,70);rr(g,-64,190,48,44,6,'#5b5470',O,12);rr(g,16,190,48,44,6,'#5b5470',O,12);
  for(const s of[-40,40])poly(g,[[s-22,240],[s+22,240],[s,340+Math.abs(s)]],'#ffc21a','#ff6a1a',10);};
const gem=(g,x,y,k,c,r=0)=>at(g,x,y,k,r,()=>{const O='#052430';const T=[[-150,-210],[150,-210]],G=[[-260,-60],[-100,-60],[100,-60],[260,-60]],B=[0,280];
    poly(g,[T[0],T[1],G[3],B,G[0]],c[1],O,20);poly(g,[T[0],G[0],G[1]],c[2]);poly(g,[T[0],T[1],[0,-60]],c[0]);poly(g,[T[0],G[1],[0,-60]],c[1]);poly(g,[T[1],G[3],G[2]],c[3]);poly(g,[G[0],G[1],B],c[1]);poly(g,[G[1],G[2],B],c[2]);poly(g,[G[2],G[3],B],c[3]);poly(g,[[-120,-190],[-20,-190],[-80,-110]],'#fff');poly(g,[T[0],T[1],G[3],B,G[0]],null,O,20);});
const drone=(g,x,y,k,c,r=0)=>at(g,x,y,k,r,()=>{const O='#07060f';for(const s of[-1,1]){g.save();g.scale(s,1);poly(g,[[120,-70],[330,-190],[440,-60],[360,-90],[300,40],[130,60]],c[1],O,18);poly(g,[[150,-60],[320,-160],[380,-100],[180,-20]],c[0]);poly(g,[[60,150],[150,120],[170,290],[110,210]],c[1],O,16);g.restore();}
    disc(g,0,0,200,c[0],O,22);g.save();g.beginPath();g.arc(0,0,190,0,TAU);g.arc(-50,-50,200,0,TAU,true);g.fillStyle=c[1];g.fill('evenodd');g.restore();rr(g,-215,-34,430,68,34,'#191627',O,14);disc(g,0,0,112,'#191627',O,14);disc(g,0,0,78,'#ff2348');disc(g,0,0,40,'#ffd0c0');disc(g,-26,-28,14,'#fff');g.beginPath();g.moveTo(0,-200);g.lineTo(0,-290);g.lineWidth=18;g.strokeStyle=O;g.stroke();disc(g,0,-300,26,'#ff2348',O,12);});
const H={
comet(g,alone){at(g,-40,90,1,-.0,()=>{const c=['#ff2e7e','#ff7a1a','#ffc21a','#fff1c4'];[330,262,190,112].forEach((r,i)=>{g.beginPath();g.arc(-130,130,r,Math.PI*.25,Math.PI*1.25);g.lineTo(-130-r*.707+1500,130-r*.707-1500);g.lineTo(-130+r*.707+1500,130+r*.707-1500);g.closePath();g.fillStyle=c[i];g.fill();});
    disc(g,-130,130,205,'#e9fbff','#241056',18);g.save();g.beginPath();g.arc(-130,130,196,0,TAU);g.clip();disc(g,-60,60,190,null,null);g.fillStyle='#8fd8f5';g.beginPath();g.arc(-130,130,196,0,TAU);g.arc(-185,75,190,0,TAU,true);g.fill('evenodd');for(const[x,y,r]of[[-200,60,38],[-90,170,52],[-210,200,28],[-60,60,24]]){disc(g,x,y,r,'#5fb6dc');disc(g,x+r*.18,y+r*.2,r*.78,'#bfeeff');}g.restore();});
  if(!alone)at(g,230,-110,.95,.62,()=>ship(g));},
rally(g,c=['#d8281f','#ff5a3c','#ff4a30'],n='SR 06'){// a hover racer from behind
  const O='#16202e';oval(g,0,330,450,46,'rgba(10,20,40,.45)');for(const s of[-1,1]){g.save();g.scale(s,1);poly(g,[[150,-40],[470,30],[500,190],[430,250],[150,200]],c[0],O,16);poly(g,[[180,-10],[440,50],[455,110],[180,70]],c[1]);rr(g,300,110,150,130,30,'#2a3446',O,16);disc(g,375,175,46,'#ffb01a','#fff0b0',12);poly(g,[[330,235],[420,235],[375,360]],'#38e0ff');g.restore();}
  poly(g,[[-190,-20],[-120,-190],[120,-190],[190,-20],[230,200],[-230,200]],c[2],O,18);poly(g,[[-120,-40],[-86,-160],[86,-160],[120,-40]],'#1c3a5c',O,12);poly(g,[[-60,-60],[-40,-145],[-10,-145],[-30,-60]],'#7fd4ff');rr(g,-44,-190,88,390,0,'#fff3df');rr(g,-96,-158,192,112,10,null);
  poly(g,[[-120,-40],[-86,-160],[86,-160],[120,-40]],'#1c3a5c',O,12);poly(g,[[-66,-58],[-48,-145],[-12,-145],[-30,-58]],'#7fd4ff');poly(g,[[-330,-250],[330,-250],[350,-195],[-350,-195]],'#fff3df',O,16);for(const s of[-1,1])poly(g,[[s*200,-195],[s*240,-195],[s*200,-20],[s*160,-20]],'#2a3446',O,12);
  rr(g,-170,70,340,96,16,'#1b2230',O,14);g.font='88px "Racing Sans One"';g.fillStyle='#ffc21a';g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,122);rr(g,-210,186,420,46,12,'#2a3446',O,14);},
moles(g,hat=['#ffc21a','#ffa012','#fff0a8'],hole=1){const O='#2b1420';if(hole){oval(g,0,300,480,130,'#7a4a86',O,18);oval(g,0,285,380,90,'#2b1420');}g.save();g.beginPath();g.rect(-600,-600,1200,890);g.ellipse(0,285,380,90,0,0,TAU);g.clip();
    g.beginPath();g.moveTo(-250,360);g.bezierCurveTo(-300,-120,-190,-300,0,-300);g.bezierCurveTo(190,-300,300,-120,250,360);g.closePath();g.fillStyle='#6b4a3a';g.fill();g.strokeStyle=O;g.lineWidth=18;g.stroke();g.save();g.clip();oval(g,0,260,170,210,'#c79a72');g.fillStyle='rgba(43,20,32,.22)';g.fillRect(130,-300,200,700);g.restore();g.restore();
  for(const s of[-1,1]){g.save();g.scale(s,1);oval(g,96,-90,56,64,'#fff',O,14);disc(g,82,-80,26,'#1a0d14');disc(g,74,-92,9,'#fff');g.beginPath();g.moveTo(40,-176);g.lineTo(150,-150);g.lineWidth=20;g.lineCap='round';g.strokeStyle=O;g.stroke();
    oval(g,268,236,104,62,'#ff9db0',O,16,-.2);for(const x of[196,250,304,350])poly(g,[[x-20,270],[x+18,262],[x+4,338]],'#fff4dc',O,10);g.restore();}
  oval(g,0,4,96,66,'#ff7f9a',O,16);oval(g,-26,-18,30,14,'#ffd0da');rr(g,-40,92,38,56,8,'#fff',O,10);rr(g,2,92,38,56,8,'#fff',O,10);
  g.beginPath();g.moveTo(-225,-178);g.bezierCurveTo(-200,-420,200,-420,225,-178);g.closePath();g.fillStyle=hat[0];g.fill();g.strokeStyle=O;g.lineWidth=18;g.stroke();rr(g,-262,-208,524,48,24,hat[1],O,16);g.beginPath();g.arc(-60,-250,80,Math.PI*1.05,Math.PI*1.4);g.strokeStyle=hat[2];g.lineWidth=18;g.stroke();disc(g,0,-270,62,'#fdfbe0',O,16);disc(g,0,-270,32,'#fff');},
fists(g){const O='#19060a';poly(g,[[-190,250],[190,250],[250,560],[-250,560]],'#39414f',O,20);for(let i=0;i<3;i++)rr(g,-220-i*8,290+i*76,440+i*16,40,12,'#6c7788',O,12);
  rr(g,-320,-150,640,420,80,'#d9a01c',O,22);for(let i=0;i<4;i++){const x=-322+i*162;rr(g,x,-290+[26,0,10,46][i],158,330,60,'#ffc832',O,20);rr(g,x+26,-262+[26,0,10,46][i],62,60,26,'#fff0a8');disc(g,x+79,-70+[26,0,10,46][i]*.5,30,'#8a5a0c',O,10);}
  g.save();g.rotate(-.12);rr(g,-330,78,470,150,70,'#ffc832',O,20);rr(g,-290,100,250,36,18,'#fff0a8');rr(g,40,94,78,118,40,'#d9a01c',O,14);g.restore();g.fillStyle='#d9a01c';},
vault(g){
  gem(g,-290,120,.72,['#ffd9ec','#ff7ab8','#ff3d94','#b8125e'],-.3);gem(g,290,120,.72,['#fff3b8','#ffd24a','#ffae12','#c06a00'],.3);gem(g,0,-10,1.2,['#e0fffb','#5ff0e0','#14c8c0','#067a8c']);for(const[x,y,s]of[[-370,-230,60],[360,-260,80],[210,300,50],[-180,330,40]])poly(g,[[x,y-s],[x+s*.18,y-s*.18],[x+s,y],[x+s*.18,y+s*.18],[x,y+s],[x-s*.18,y+s*.18],[x-s,y],[x-s*.18,y-s*.18]],'#fff');},
swarm(g){
  drone(g,-330,-200,.42,['#b48cff','#6a3fd0'],-.2);drone(g,330,-200,.42,['#b48cff','#6a3fd0'],.2);drone(g,0,50,1.05,['#7dff5a','#1fa84a']);}
};
// ---- backgrounds ----
const grad=(g,h,c)=>{const q=g.createLinearGradient(0,0,0,h);c.forEach(([t,k])=>q.addColorStop(t,k));return q;};
function burst(g,x,y,r,n,a,b){for(let i=0;i<n*2;i++){const t=i*Math.PI/n;poly(g,[[x,y],[x+Math.cos(t)*r,y+Math.sin(t)*r],[x+Math.cos(t+Math.PI/n)*r,y+Math.sin(t+Math.PI/n)*r]],i%2?a:b);}}
function dots(g,w,h,x0,y0,R,c){g.fillStyle=c;const s=w/34;for(let j=0;j*s*.87<h+s;j++)for(let i=0;i<=35;i++){const x=(i+(j%2)*.5)*s,y=j*s*.87,k=Math.min(1,Math.max(0,(Math.hypot(x-x0,y-y0)-R*.55)/R));if(k>.05){g.beginPath();g.arc(x,y,s*.62*k,0,TAU);g.fill();}}}
const B={
comet(g,w,h,f){g.fillStyle=grad(g,h,[[0,'#120a3a'],[.55,'#2a1470'],[1,'#5a1a8a']]);g.fillRect(0,0,w,h);stars(g,w,h,170*h/w|0,'#cfe4ff');},
rally(g,w,h,f){const y=f.y+f.s*.02;g.fillStyle=grad(g,y,[[0,'#0d3b5c'],[.45,'#14808a'],[.8,'#ffb347'],[1,'#ff6a3a']]);g.fillRect(0,0,w,y);stars(g,w,y*.45,50,'#fff');
  const R=f.s*(f.wide?.2:.36),X=w*(f.wide?.72:.5),Y=h*.2;if(!f.strip){oval(g,X,Y,R*1.75,R*.36,null,'#ffe2a0',R*.16,-.25);disc(g,X,Y,R,'#ffc870');g.save();g.beginPath();g.arc(X,Y,R,0,TAU);g.clip();g.translate(X,Y);g.rotate(-.25);for(const[a,b,c]of[[-.7,.22,'#ff9c4a'],[-.2,.16,'#f27a3a'],[.12,.28,'#ff9c4a'],[.6,.3,'#d9603a']]){g.fillStyle=c;g.fillRect(-R*1.2,a*R,R*2.4,b*R);}g.restore();g.beginPath();g.ellipse(X,Y,R*1.75,R*.36,-.25,.12,Math.PI-.12);g.strokeStyle='#ffe2a0';g.lineWidth=R*.16;g.stroke();}
  g.fillStyle='#3a1d5a';g.fillRect(0,y,w,h-y);poly(g,[[w*.5-f.s*.04,y],[w*.5+f.s*.04,y],[w*.5+f.s*1.1,h],[w*.5-f.s*1.1,h]],'#241238');const n=9;for(let i=0;i<n;i++){const a=(i/n)**2.2,b=((i+1)/n)**2.2,Y0=y+(h-y)*a,Y1=y+(h-y)*b;for(const s of[-1,1]){const e=t=>f.s*(.04+1.06*t);poly(g,[[w/2+s*e(a),Y0],[w/2+s*e(b),Y1],[w/2+s*e(b)*1.16,Y1],[w/2+s*e(a)*1.16,Y0]],i%2?'#fff3df':'#ff4a30');}}},
moles(g,w,h,f){g.fillStyle='#ffcf3a';g.fillRect(0,0,w,h);burst(g,f.x,f.y,h*1.4,14,'#ffcf3a','#ffb51f');const y=f.y+f.s*.12;g.beginPath();g.moveTo(0,y+f.s*.1);g.quadraticCurveTo(w*.5,y-f.s*.16,w,y+f.s*.1);g.lineTo(w,h);g.lineTo(0,h);g.fillStyle='#b777b8';g.fill();g.beginPath();g.moveTo(0,y+f.s*.36);g.quadraticCurveTo(w*.5,y+f.s*.12,w,y+f.s*.36);g.lineTo(w,h);g.lineTo(0,h);g.fillStyle='#9a5ea4';g.fill();const R=rng(5);for(let i=0;i<9;i++){const X=R()*w,Y=y+f.s*(.2+.6*R()),r=f.s*(.03+.05*R());oval(g,X,Y,r,r*.35,'#7a4a86');}
  if(!f.wide&&!f.strip){const X=w*.5,Y=h*.2,r=w*.24;disc(g,X,Y,r,'#fff7dc','#2b1420',14);for(const[a,b,c]of[[-.4,-.3,.2],[.3,.1,.26],[-.2,.45,.16],[.35,-.5,.12]])disc(g,X+a*r,Y+b*r,c*r,'#e6d6b0');}},
fists(g,w,h,f){g.fillStyle='#b80f1c';g.fillRect(0,0,w,h);burst(g,f.x,f.y,h*1.4,12,'#b80f1c','#ea2a22');dots(g,w,h,f.x,f.y,f.s*(f.strip?1.5:1.15),'#5c0812');const n=11,p=[];for(let i=0;i<n*2;i++){const t=i*Math.PI/n+.1,r=f.s*(i%2?.5:.68);p.push([f.x+Math.cos(t)*r,f.y+Math.sin(t)*r]);}poly(g,p,'#fff3df','#19060a',f.s*.018);},
vault(g,w,h,f){g.fillStyle=grad(g,h,[[0,'#04323a'],[.6,'#076a68'],[1,'#03262e']]);g.fillRect(0,0,w,h);for(let i=9;i>0;i--){const r=f.s*.17*i,p=[];for(let k=0;k<6;k++)p.push([f.x+Math.cos(k*TAU/6+.52)*r,f.y+Math.sin(k*TAU/6+.52)*r]);poly(g,p,i%2?'rgba(120,255,226,.10)':'rgba(3,38,46,.32)','rgba(150,255,230,.32)',5);}},
swarm(g,w,h,f){g.fillStyle=grad(g,h,[[0,'#050410'],[1,'#1a0a3c']]);g.fillRect(0,0,w,h);stars(g,w,h,90*h/w|0,'#a8b4ff');const y=f.y+f.s*.3;g.save();g.beginPath();g.rect(0,y,w,h);g.clip();g.fillStyle='#12062c';g.fillRect(0,y,w,h);g.strokeStyle='#ff2ee0';g.lineWidth=5;for(let i=-14;i<=14;i++){g.beginPath();g.moveTo(w/2+i*w*.05,y);g.lineTo(w/2+i*w*.42,h);g.stroke();}for(let i=0;i<9;i++){const Y=y+(h-y)*(i/9)**2;g.beginPath();g.moveTo(0,Y);g.lineTo(w,Y);g.stroke();}g.restore();
  for(const[x,c]of[[-.42,'#38e0ff'],[.42,'#38e0ff'],[-.3,'#ff2ee0'],[.3,'#ff2ee0']]){g.beginPath();g.moveTo(f.x+x*f.s*.4,y);g.lineTo(f.x+x*f.s*1.5,0);g.lineWidth=f.s*.022;g.strokeStyle=c;g.stroke();g.lineWidth=f.s*.007;g.strokeStyle='#fff';g.stroke();}}
};
const D=[
{id:'comet-run',name:'Comet Run',k:'comet',title:['COMET','RUN'],font:'"Racing Sans One"',edge:'#160b33',rim:'#fff1c4',fill:['#ffc21a','#ff2e7e'],slant:-.09,trim:'#ff2e7e'},
{id:'saturn-rally',name:'Saturn Rally',k:'rally',title:['SATURN','RALLY'],font:'"Racing Sans One"',edge:'#16202e',rim:'#16202e',fill:['#fff3df','#ffc21a'],slant:-.06,trim:'#ff4a30'},
{id:'moon-moles',name:'Moon Moles',k:'moles',title:['MOON','MOLES'],font:'Bungee',max:290,edge:'#2b1420',rim:'#fff7dc',fill:['#ff7f9a','#d92e5a'],trim:'#ffb51f'},
{id:'titan-fists',name:'Titan Fists',k:'fists',title:['TITAN','FISTS'],font:'Bangers',edge:'#19060a',rim:'#19060a',fill:['#fff3b0','#ffb012'],slant:-.08,trim:'#ea2a22'},
{id:'crystal-vault',name:'Crystal Vault',k:'vault',title:['CRYSTAL','VAULT'],font:'"Russo One"',edge:'#03262e',rim:'#5ff0e0',fill:['#ffffff','#5ff0e0'],trim:'#14c8c0'},
{id:'drone-swarm',name:'Drone Swarm',k:'swarm',title:['DRONE','SWARM'],font:'"Russo One"',edge:'#07060f',rim:'#ff2ee0',fill:['#ffffff','#ffc8f6'],trim:'#7dff5a'}];
const get=d=>typeof d==='string'?D.find(x=>x.id===d):d;
function side(d,kind){d=get(d);const up=kind!=='table',w=up?1024:1280,h=up?2048:1024,c=cv(w,h),g=c.getContext('2d');
  // what every cabinet of the kind shows whole: the lower half of an upright, the middle of the table
  const f=up?{x:w*.5,y:1650,s:680}:{x:w*.29,y:h*.52,s:600,wide:1};B[d.k](g,w,h,f);at(g,f.x,f.y,f.s/1000,0,()=>H[d.k](g));
  up?at(g,w*.5,1210,.69,0,()=>title(g,d)):at(g,w*.71,h*.5,.5,0,()=>title(g,d));return c;}
function marquee(d){d=get(d);const w=1024,h=256,c=cv(w,h),g=c.getContext('2d'),f={x:d.k==='comet'?150:w/2,y:h*.55,s:d.k==='fists'?700:250,strip:1};B[d.k](g,w,h,f);if(d.k!=='rally')for(const x of[118,w-118])at(g,x,h*.52,.23,0,()=>H[d.k](g));else for(const x of[118,w-118])at(g,x,h*.56,.21,0,()=>H.rally(g));
  const one={...d,title:[d.title.join(' ')],slant:0,max:250};at(g,w/2,h/2,.62,0,()=>title(g,one));return c;}
function screen(d){d=get(d);const w=640,h=480,c=cv(w,h),g=c.getContext('2d');B[d.k](g,w,h,{x:w/2,y:h*.6,s:330,strip:1});g.fillStyle='rgba(4,4,14,.45)';g.fillRect(0,0,w,h);at(g,w/2,h*.62,.27,0,()=>H[d.k](g));at(g,w/2,h*.24,.36,0,()=>title(g,{...d,title:[d.title.join(' ')]}));
  g.textBaseline='middle';g.font='16px "Press Start 2P"';g.textAlign='left';g.fillStyle='#ff5a4a';g.fillText('1UP',28,28);g.textAlign='right';g.fillText('2UP',w-28,28);g.textAlign='center';g.fillText('HIGH SCORE',w/2,28);g.fillStyle='#fff';g.fillText('088450',w/2,50);g.textAlign='left';g.fillText('000000',28,50);g.textAlign='right';g.fillText('000000',w-28,50);g.textAlign='center';g.fillStyle='#ffe14a';g.font='20px "Press Start 2P"';g.fillText('INSERT COIN',w/2,h-34);
  g.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,2);return c;}
// ---- the pieces of the games in arcade.js: name, picture size, how much of the drawing fits in it, how to draw it ----
function titan(g,face){const O='#19060a';poly(g,[[-330,180],[330,180],[250,560],[-250,560]],'#5b6678',O,20);for(const s of[-1,1]){g.save();g.scale(s,1);rr(g,190,120,240,190,70,'#7d8a9e',O,20);disc(g,310,215,40,'#39414f',O,12);g.restore();}
  rr(g,-90,60,180,120,20,'#39414f',O,18);rr(g,-150,270,300,170,24,'#39414f',O,16);for(let i=0;i<3;i++)disc(g,-80+i*80,355,26,face?'#4a2024':'#ffc21a',O,10);
  rr(g,-220,-330,440,410,90,'#8d9bb0',O,22);rr(g,-190,-306,150,60,30,'#c3cede');rr(g,-262,-190,60,150,24,'#5b6678',O,16);rr(g,202,-190,60,150,24,'#5b6678',O,16);rr(g,-170,-210,340,130,50,'#191627',O,16);
  if(face)for(const s of[-1,1]){g.strokeStyle='#ff5a4a';g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(s*85-32,-177);g.lineTo(s*85+32,-113);g.moveTo(s*85+32,-177);g.lineTo(s*85-32,-113);g.stroke();}
  else for(const s of[-1,1])poly(g,[[s*36,-120],[s*130,-172],[s*130,-112],[s*50,-104]],'#ff2348');
  rr(g,-110,-40,220,70,face?34:14,'#191627',O,14);if(!face)for(let i=0;i<4;i++)rr(g,-92+i*48,-24,38,38,6,'#dfe6f0');poly(g,[[-40,-330],[0,-430],[40,-330]],'#ea2a22',O,18);}
const SPRITES=[
['ship',192,1300,g=>ship(g)],['comet',320,1500,g=>{g.translate(170,120);H.comet(g,1);}],
['racer',256,1100,g=>H.rally(g)],['rival1',256,1100,g=>H.rally(g,['#1f58c8','#5aa0ff','#3a7cf0'],'TT 21')],['rival2',256,1100,g=>H.rally(g,['#5a2a9a','#b48cff','#8a4ae0'],'MV 88')],
['mole',256,1000,g=>H.moles(g,undefined,0)],['tenant',256,1000,g=>H.moles(g,['#3ec8d8','#1f98b0','#d8faff'],0)],
['glove',192,960,g=>H.fists(g)],['titan',384,1200,g=>titan(g)],['titan-hit',384,1200,g=>titan(g,1)],
...[['#e0fffb','#5ff0e0','#14c8c0','#067a8c'],['#ffd9ec','#ff7ab8','#ff3d94','#b8125e'],['#fff3b8','#ffd24a','#ffae12','#c06a00'],['#dfe4ff','#93a4ff','#5a6cf0','#2f3cae'],['#e2ffd0','#9cf05e','#4fc42a','#22781a']].map((c,i)=>['gem'+i,128,620,g=>{g.translate(0,-35);gem(g,0,0,1,c);}]),
['drone1',160,1000,g=>drone(g,0,20,1,['#7dff5a','#1fa84a'])],['drone2',160,1000,g=>drone(g,0,20,1,['#b48cff','#6a3fd0'])]];
const sprites=()=>SPRITES.map(([n,px,fit,draw])=>{const c=cv(px,px),g=c.getContext('2d');at(g,px/2,px/2,px/fit,0,()=>draw(g));return[n,c];});
return{designs:D,side,marquee,screen,sprites};
})();
