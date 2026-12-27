// Port Titan's floor editor: the map of one floor to draw on, and the list of every floor to pick from.
// Used by editor.html, which owns the story, the forms and saving. Needs data.js.
//
// PT_FLOORS(ed) gets the editor's helpers and returns:
//   view(F)     the sections of the floor page that hold the map, what is selected on it, its problems and its size
//   changed(F)  called after every change, so that the map is drawn again and the change can be undone
//   picker()    the page with every floor of every story
//   SHAPES      the floors a new one can start from
//
// A floor is rows of characters (grid) and what the letters stand for (legend). The editor picks the letters itself, so that nobody has to
// think of them: placing something makes a new letter, and rubbing out the last tile of a letter that no event uses forgets it.
window.PT_FLOORS=ed=>{
'use strict';
const D=window.PT_DATA,{h,btn,sect,sure}=ed,MAX=40,MIN=3,GROUND='#.,~',DX=[0,1,0,-1],DZ=[-1,0,1,0];
const LETTERS=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+*@!?$%&'],MORE=Array.from({length:64},(_,i)=>String.fromCharCode(0xc0+i)).filter(c=>c!=='×'&&c!=='÷');
const copy=v=>JSON.parse(JSON.stringify(v)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- a floor as data ---------- */
const wide=F=>Math.max(1,...F.grid.map(r=>r.length)),tall=F=>F.grid.length;
const square=F=>{const W=wide(F);if(F.grid.some(r=>r.length!==W))F.grid=F.grid.map(r=>r.padEnd(W,'#'));};
const inside=(F,x,z)=>x>=0&&z>=0&&z<F.grid.length&&x<F.grid[z].length;
const at=(F,x,z)=>inside(F,x,z)?F.grid[z][x]:'#';
const set=(F,x,z,c)=>{if(inside(F,x,z)&&F.grid[z][x]!==c)F.grid[z]=F.grid[z].slice(0,x)+c+F.grid[z].slice(x+1);};
const legend=(F,c)=>GROUND.includes(c)?null:F.legend[c]||null;
const tilesOf=(F,c)=>{const o=[];F.grid.forEach((r,z)=>{for(let x=0;x<r.length;x++)if(r[x]===c)o.push([x,z]);});return o;};
const isShip=L=>!!L&&L.kind==='prop'&&L.look==='ship';
const solid=L=>L.kind==='terminal'||isShip(L);
const newLetter=F=>LETTERS.concat(MORE).find(c=>!F.legend[c]&&!F.grid.some(r=>r.includes(c)));
// What is left behind when something is taken off a tile: the ground beside it, or a wall for a wall terminal.
function under(F,x,z){const L=legend(F,at(F,x,z));if(L&&L.kind==='terminal')return'#';const near=DX.map((d,i)=>at(F,x+d,z+DZ[i]));return near.includes(',')&&!near.includes('.')?',':'.';}
// Something new turns its back to a wall and faces open floor, or else faces south, towards the bottom of the map.
function faceOut(F,x,z){const open=i=>{const c=at(F,x+DX[i],z+DZ[i]);return c==='.'||c===',';};return[2,1,3,0].find(i=>open(i)&&at(F,x+DX[(i+2)%4],z+DZ[(i+2)%4])==='#')??2;}
// The events and steps that point at a letter of this floor. sure is false for those that work on any floor.
function usesOf(F,c){const out=[];for(const e of ed.C.events||[]){const here=!e.floor||e.floor===F.id,hit=here&&['bump','step','meet','win','terminal'].includes(e.when)&&e.key===c||
  (e.do||[]).some(s=>(s.t==='goto'?s.floor===F.id&&s.at===c:['spawn','remove','lock'].includes(s.t)&&(s.floor?s.floor===F.id:here)&&(s.t==='spawn'?s.at:s.key)===c||s.t==='defend'&&(s.floor?s.floor===F.id:here)&&(s.guard===c||s.from===c)));if(hit)out.push(e);}return out;}
// Forgets letters that are no longer on the map, unless an event still points at them.
function tidy(F,before){for(const c of before)if(F.legend[c]&&!F.grid.some(r=>r.includes(c))&&!usesOf(F,c).length)delete F.legend[c];}
const painted=F=>new Set(F.grid.join('').replace(/[#.,~]/g,''));
// Things that go together with a ship: the tiles of the same letter that touch this one.
function group(F,x,z){const c=at(F,x,z);if(!isShip(legend(F,c)))return[[x,z]];const out=[[x,z]];for(let i=0;i<out.length;i++)for(let d=0;d<4;d++){const n=[out[i][0]+DX[d],out[i][1]+DZ[d]];if(at(F,...n)===c&&!out.some(p=>p[0]===n[0]&&p[1]===n[1]))out.push(n);}return out;}

const SHAPES={
  room:['One room',()=>box(9,7)],
  hall:['A long hall with side rooms',()=>{const g=box(19,11).map(()=>'#'.repeat(19));for(let x=1;x<18;x++)put(g,x,5,'.');for(const x0 of[1,7,13])for(const z0 of[1,7]){for(let z=z0;z<z0+3;z++)for(let x=x0;x<x0+5;x++)put(g,x,z,'.');put(g,x0+2,z0===1?4:6,'.');}return g;}],
  ring:['Rooms around a courtyard',()=>{const g=box(17,13);for(let z=3;z<10;z++)for(let x=3;x<14;x++)put(g,x,z,'#');for(let z=4;z<9;z++)for(let x=4;x<13;x++)put(g,x,z,'.');for(const[x,z]of[[8,3],[8,9],[3,6],[13,6]])put(g,x,z,'.');return g;}],
  deck:['An open deck with railings',()=>{const g=box(15,9);return g.map((r,z)=>z===0||z===8?'~'.repeat(15):'#'+r.slice(1,-1)+'#');}],
  blank:['Solid wall, to carve yourself',()=>Array.from({length:16},()=>'#'.repeat(16))]};
function box(w,d){return Array.from({length:d},(_,z)=>z===0||z===d-1?'#'.repeat(w):'#'+'.'.repeat(w-2)+'#');}
function put(g,x,z,c){g[z]=g[z].slice(0,x)+c+g[z].slice(x+1);}
function make(id,shape){const grid=(SHAPES[shape]||SHAPES.room)[1](),f={id,name:'New floor',desc:'',on:'',locked:false,grid,legend:{S:{kind:'start',dir:1}}};
  let spot=null;grid.forEach((r,z)=>{for(let x=0;x<r.length&&!spot;x++)if(r[x]==='.')spot=[x,z];});if(!spot){spot=[2,7];}set(f,spot[0],shape==='hall'?5:spot[1],'S');return f;}

/* ---------- what can be placed ---------- */
const THINGS={
  start:['Start',()=>({kind:'start',dir:1})],
  person:['Person',()=>({kind:'prop',look:'person',name:'',race:'terran',gender:'f',figure:1,dir:2})],
  door:['Door',()=>({kind:'door',name:'',locked:false,flag:''})],
  foes:['Enemies',()=>({kind:'foes',title:'',group:['drone']})],
  crate:['Crate',()=>({kind:'prop',look:'crate',name:'',loot:{potions:1}})],
  med:['Med station',()=>({kind:'prop',look:'med',name:''})],
  scenery:['Furniture',()=>({kind:'prop',look:'scenery',place:lastPlace,dir:2,name:''})],
  terminal:['Terminal',()=>({kind:'prop',look:'terminal',name:''})],
  wall:['Wall screen',()=>({kind:'terminal',name:'',action:''})],
  ship:['Ship',()=>({kind:'prop',look:'ship',name:''})],
  mark:['Marked tile',()=>({kind:'mark',note:''})]};
const GROUNDS={'#':'Wall','.':'Floor',',':'Roofed floor','~':'Open edge'};
const TOOLS={pick:['Select','Tap a tile to see what is there. Drag something to move it. Drag anywhere else to move the map.'],paint:['Paint','Tap or drag to paint.'],box:['Fill a box','Drag from one corner to the other to fill the box.'],
  room:['Room','Drag from corner to corner to make a room with walls around it. Doors and wall screens in the way stay.'],pour:['Pour','Tap a tile to change it and every tile like it that touches it.'],area:['Copy area','Drag over a part of the map to copy, move or clear it.']};
let lastPlace='cafe';
const nameOf=L=>{if(!L)return'';const w=L.who&&(ed.S.characters||[]).find(c=>c.id===L.who);return L.name||L.title||L.note||w&&w.name||(L.kind==='prop'&&L.look==='scenery'?(D.PLACES[L.place]||'').split(':')[0]:'')||'';};
const typeOf=L=>!L?'mark':L.kind==='prop'?(THINGS[L.look]?L.look:'crate'):L.kind==='terminal'?'wall':L.kind;
const label=L=>{const t=(THINGS[typeOf(L)]||['Object'])[0],n=nameOf(L);return n?t+': '+n:t;};
const turns=L=>L.kind==='start'||L.kind==='prop'&&(isShip(L)||L.look==='person'||L.look==='scenery')||L.kind==='mark'&&!!L.place;

/* ---------- drawing ---------- */
const INK={start:'#2a8a50',person:'#8a5ac8',door:'#9aa4b8',foes:'#b03434',crate:'#9a721c',med:'#1c8a78',scenery:'#5a6a92',terminal:'#1c7a96',wall:'#1c7a96',ship:'#4a78b8',mark:'#3a4a9a',none:'#7a2a7a'};
function arrow(g,x,y,s,d){g.save();g.translate(x+s/2,y+s/2);g.rotate(d*Math.PI/2);g.beginPath();g.moveTo(0,-s*.49);g.lineTo(s*.13,-s*.35);g.lineTo(-s*.13,-s*.35);g.closePath();g.fillStyle='#ffd27a';g.fill();g.restore();}
function ground(g,c,x,y,s){
  g.fillStyle=c==='#'?'#46526c':c==='~'?'#0a2036':c===','?'#232d4c':'#161d33';g.fillRect(x,y,s,s);
  if(c==='#'){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x,y,s,Math.max(1,s*.12));}
  else if(c===','){g.strokeStyle='rgba(150,175,230,.28)';g.lineWidth=1;g.beginPath();g.moveTo(x+s*.3,y+s*.45);g.lineTo(x+s*.5,y+s*.3);g.lineTo(x+s*.7,y+s*.45);g.stroke();}
  else if(c==='~'){g.strokeStyle='#3f8fc0';g.lineWidth=Math.max(1,s*.05);for(const k of[.36,.64]){g.beginPath();g.moveTo(x+s*.15,y+s*k);g.quadraticCurveTo(x+s*.33,y+s*(k-.13),x+s*.5,y+s*k);g.quadraticCurveTo(x+s*.67,y+s*(k+.13),x+s*.85,y+s*k);g.stroke();}}
  else{g.fillStyle='rgba(150,175,230,.3)';g.fillRect(x+s/2-.75,y+s/2-.75,1.5,1.5);}
}
function thing(g,t,x,y,s){
  const m=s*.1,R=(a,b,w,k)=>g.fillRect(x+s*a,y+s*b,s*w,s*k),round=(a,b,r)=>{g.beginPath();g.arc(x+s*a,y+s*b,s*r,0,7);g.fill();};
  g.fillStyle=INK[t]||INK.none;g.beginPath();if(g.roundRect)g.roundRect(x+m,y+m,s-2*m,s-2*m,s*.14);else g.rect(x+m,y+m,s-2*m,s-2*m);
  if(t==='mark'){g.globalAlpha*=.55;g.fill();g.globalAlpha/=.55;g.strokeStyle='#9fb0ff';g.lineWidth=Math.max(1,s*.05);g.setLineDash([s*.12,s*.08]);g.stroke();g.setLineDash([]);}else g.fill();
  g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=Math.max(1,s*.07);
  if(t==='person'){round(.5,.38,.12);g.beginPath();g.arc(x+s*.5,y+s*.74,s*.2,Math.PI,0);g.fill();}
  else if(t==='door'){g.fillStyle='#1a2136';R(.3,.2,.4,.62);g.fillStyle='#ffd27a';round(.61,.52,.045);}
  else if(t==='foes'){g.beginPath();g.moveTo(x+s*.5,y+s*.22);g.lineTo(x+s*.78,y+s*.74);g.lineTo(x+s*.22,y+s*.74);g.closePath();g.fill();g.fillStyle=INK.foes;R(.47,.4,.06,.17);R(.47,.62,.06,.06);}
  else if(t==='crate'){g.strokeRect(x+s*.27,y+s*.3,s*.46,s*.42);g.beginPath();g.moveTo(x+s*.27,y+s*.45);g.lineTo(x+s*.73,y+s*.45);g.stroke();}
  else if(t==='med'){R(.43,.25,.14,.5);R(.25,.43,.5,.14);}
  else if(t==='terminal'||t==='wall'){g.strokeRect(x+s*.24,y+s*.28,s*.52,s*.34);if(t==='terminal')R(.42,.64,.16,.12);else{R(.32,.38,.3,.05);R(.32,.48,.2,.05);}}
  else if(t==='ship'){g.beginPath();g.moveTo(x+s*.8,y+s*.5);g.lineTo(x+s*.25,y+s*.25);g.lineTo(x+s*.36,y+s*.5);g.lineTo(x+s*.25,y+s*.75);g.closePath();g.fill();}
  else if(t==='scenery'){R(.24,.4,.52,.1);R(.29,.5,.07,.24);R(.64,.5,.07,.24);}
  else if(t==='start'){g.beginPath();g.moveTo(x+s*.34,y+s*.78);g.lineTo(x+s*.34,y+s*.24);g.stroke();g.beginPath();g.moveTo(x+s*.36,y+s*.24);g.lineTo(x+s*.74,y+s*.37);g.lineTo(x+s*.36,y+s*.52);g.closePath();g.fill();}
  else if(t==='none'){g.font='700 '+s*.5+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',x+s/2,y+s/2);}
}
function tile(g,F,cx,cz,x,y,s){
  const c=at(F,cx,cz),L=legend(F,c);if(GROUND.includes(c)){ground(g,c,x,y,s);return;}
  ground(g,under(F,cx,cz),x,y,s);thing(g,L?typeOf(L):'none',x,y,s);if(s>=16&&L&&turns(L)&&!isShip(L))arrow(g,x,y,s,L.dir==null?2:L.dir&3);
}
// The whole floor, small, for a list
function thumb(F,size){const c=h('canvas',{class:'thumb','aria-hidden':'true'}),W=wide(F),H=tall(F),s=Math.max(2,Math.floor(size*2/Math.max(W,H)));c.width=W*s;c.height=H*s;const g=c.getContext('2d');
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){const ch=at(F,x,z),L=legend(F,ch);g.fillStyle=ch==='#'?'#46526c':ch==='~'?'#123a5c':L?INK[typeOf(L)]:'#0c1120';g.fillRect(x*s,z*s,s,s);}return c;}
function icon(kind,c){const e=h('canvas',{width:52,height:52,'aria-hidden':'true'}),g=e.getContext('2d');if(kind==='ground')ground(g,c,0,0,52);else thing(g,kind,0,0,52);return e;}

/* ---------- undo ---------- */
// Every state of a floor since it was opened, as text. Quick changes in a row, such as typing a name, count as one.
const pasts=new WeakMap();let later=0;
const pastOf=F=>{let p=pasts.get(F);if(!p)pasts.set(F,p={list:[JSON.stringify(F)],i:0});return p;};
function keep(F){clearTimeout(later);const p=pastOf(F),t=JSON.stringify(F);if(t===p.list[p.i])return;p.list.length=p.i+1;p.list.push(t);if(p.list.length>100)p.list.shift();p.i=p.list.length-1;}
function travel(F,by){keep(F);const p=pastOf(F);if(!p.list[p.i+by])return;p.i+=by;const was=JSON.parse(p.list[p.i]);for(const k in F)delete F[k];Object.assign(F,was);M.sel=M.area=null;ed.dirty();ed.render();}

/* ---------- the map ---------- */
// M is the map on the page: which tool and brush are in use, what is selected, and where the view is.
const M={F:null,tool:'pick',brush:'.',sel:null,area:null,clip:null,s:0,ox:0,oz:0,cv:null,cur:null,stroke:null,els:{},note:''};
const say=t=>{M.note=t||'';if(M.els.note)M.els.note.textContent=t||(M.clip?'Tap where the middle of the copy should go.':hintOf());};
const adding=()=>M.brush.length>1;
const hintOf=()=>adding()?'Tap a tile to place: '+THINGS[M.brush.slice(4)][0].toLowerCase()+'. Tap something that is already there to change it.':M.tool==='paint'||M.tool==='box'||M.tool==='pour'?TOOLS[M.tool][1]+' Brush: '+brushName()+'.':TOOLS[M.tool][1];
const brushName=()=>GROUNDS[M.brush]?GROUNDS[M.brush].toLowerCase():label(M.F.legend[M.brush]);
// The map is as tall as the floor needs, within the limits in the page's styles.
function shape(){const F=M.F;M.cv.style.aspectRatio=wide(F)+' / '+(tall(F)+.5);}
function fit(){const F=M.F,b=M.cv.getBoundingClientRect(),W=wide(F),H=tall(F);M.s=clamp(Math.min((b.width-12)/W,(b.height-12)/H),6,46);M.ox=(b.width-W*M.s)/2;M.oz=(b.height-H*M.s)/2;}
function bound(){const b=M.cv.getBoundingClientRect(),w=wide(M.F)*M.s,d=tall(M.F)*M.s,lim=(o,v,n)=>n<=v?clamp(o,0,v-n):clamp(o,v-n-40,40);M.ox=lim(M.ox,b.width,w);M.oz=lim(M.oz,b.height,d);}
function zoom(k,px,pz){const b=M.cv.getBoundingClientRect();if(px==null){px=b.width/2;pz=b.height/2;}const s=clamp(M.s*k,6,72),f=s/M.s;M.ox=px-(px-M.ox)*f;M.oz=pz-(pz-M.oz)*f;M.s=s;bound();draw();}
function show(x,z){const b=M.cv.getBoundingClientRect();if(M.s<20)M.s=26;const px=M.ox+(x+.5)*M.s,pz=M.oz+(z+.5)*M.s;if(px<20||pz<20||px>b.width-20||pz>b.height-20||M.s===26){M.ox=b.width/2-(x+.5)*M.s;M.oz=b.height/2-(z+.5)*M.s;}bound();draw();}
let frame=0;const draw=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;paintMap();});};
function rectOf(a,b){return{x:Math.min(a[0],b[0]),z:Math.min(a[1],b[1]),w:Math.abs(a[0]-b[0])+1,d:Math.abs(a[1]-b[1])+1};}
function paintMap(){
  const cv=M.cv,F=M.F;if(!cv||!cv.isConnected)return;const b=cv.getBoundingClientRect(),r=Math.min(3,devicePixelRatio||1),w=Math.round(b.width*r),d=Math.round(b.height*r);if(!w||!d)return;
  if(cv.width!==w||cv.height!==d){cv.width=w;cv.height=d;}if(!M.s)fit();
  const g=cv.getContext('2d'),s=M.s,W=wide(F),H=tall(F),X=x=>M.ox+x*s,Z=z=>M.oz+z*s;g.setTransform(r,0,0,r,0,0);g.fillStyle='#070a14';g.fillRect(0,0,b.width,b.height);
  const x0=Math.max(0,Math.floor(-M.ox/s)),x1=Math.min(W,Math.ceil((b.width-M.ox)/s)),z0=Math.max(0,Math.floor(-M.oz/s)),z1=Math.min(H,Math.ceil((b.height-M.oz)/s));
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)tile(g,F,x,z,X(x),Z(z),s);
  if(s>=14){g.strokeStyle='rgba(120,145,200,.14)';g.lineWidth=1;g.beginPath();for(let x=x0;x<=x1;x++){g.moveTo(X(x),Z(z0));g.lineTo(X(x),Z(z1));}for(let z=z0;z<=z1;z++){g.moveTo(X(x0),Z(z));g.lineTo(X(x1),Z(z));}g.stroke();}
  // Names, once there is room for them. A name on several tiles is written on the first.
  if(s>=30){g.font='600 11px Barlow,sans-serif';g.textAlign='center';g.textBaseline='bottom';const done={};for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){const c=at(F,x,z),n=nameOf(legend(F,c));if(!n||done[c])continue;done[c]=1;let t=n;const room=Math.max(s*2.4,70);while(t.length>3&&g.measureText(t+'…').width>room)t=t.slice(0,-1);if(t!==n)t=t.trim()+'…';const w=g.measureText(t).width;g.fillStyle='rgba(7,10,20,.78)';g.fillRect(X(x)+s/2-w/2-3,Z(z)-9,w+6,14);g.fillStyle='#e6eefc';g.fillText(t,X(x)+s/2,Z(z)+4);}}
  const ring=(a,c,dash)=>{g.strokeStyle='#070a14';g.lineWidth=5;g.setLineDash([]);g.strokeRect(X(a.x),Z(a.z),a.w*s,a.d*s);g.strokeStyle=c;g.lineWidth=2.5;g.setLineDash(dash||[]);g.strokeRect(X(a.x),Z(a.z),a.w*s,a.d*s);g.setLineDash([]);};
  const k=M.stroke;
  if(k&&k.to&&(M.tool==='box'||M.tool==='room'||M.tool==='area')&&!M.clip){const a=rectOf(k.from,k.to);if(M.tool!=='area')previewRect(g,a,X,Z,s);ring(a,'#ffb03a',[6,4]);const t=a.w+' by '+a.d;g.font='700 13px Barlow,sans-serif';g.textAlign='left';g.textBaseline='top';const tx=clamp(X(a.x)+4,2,b.width-60),tz=clamp(Z(a.z)-20,2,b.height-20);g.fillStyle='#070a14';g.fillRect(tx-3,tz-2,g.measureText(t).width+6,17);g.fillStyle='#ffd27a';g.fillText(t,tx,tz);}
  else if(M.area&&M.tool==='area')ring(M.area,'#4fe0ff',[6,4]);
  if(k&&k.carry&&k.to){const dx=k.to[0]-k.from[0],dz=k.to[1]-k.from[1];g.globalAlpha=.85;for(const[x,z]of k.carry)thing(g,typeOf(legend(F,at(F,x,z))),X(x+dx),Z(z+dz),s);g.globalAlpha=1;}
  if(M.sel&&M.tool==='pick'||M.sel&&adding())for(const[x,z]of group(F,M.sel[0],M.sel[1]))ring({x,z,w:1,d:1},'#fff');
  if(M.cur&&document.activeElement===cv)ring({x:M.cur[0],z:M.cur[1],w:1,d:1},'#4fe0ff',[3,3]);
}
function previewRect(g,a,X,Z,s){g.globalAlpha=.8;for(let z=a.z;z<a.z+a.d;z++)for(let x=a.x;x<a.x+a.w;x++){const edge=x===a.x||z===a.z||x===a.x+a.w-1||z===a.z+a.d-1,c=M.tool==='room'?(edge?'#':M.brush===','?',':'.'):M.brush;if(GROUND.includes(c))ground(g,c,X(x),Z(z),s);else thing(g,typeOf(M.F.legend[c]),X(x),Z(z),s);}g.globalAlpha=1;}

/* ---------- changing the map ---------- */
// Runs a change to the map, then keeps it for undo and brings the page up to date.
function edit(fn){const F=M.F,before=painted(F),was=JSON.stringify([F.grid,F.legend]);fn(F);tidy(F,before);if(JSON.stringify([F.grid,F.legend])===was){draw();return false;}ed.dirty();keep(F);refresh();return true;}
function place(type,x,z){
  let c=null;edit(F=>{
    const old=type==='start'&&Object.keys(F.legend).find(k=>F.legend[k].kind==='start');
    if(old){c=old;for(const[a,b]of tilesOf(F,old))set(F,a,b,under(F,a,b));}
    else{c=newLetter(F);if(!c){say('This floor has no letters left. Take something away first.');return;}F.legend[c]=THINGS[type][1]();if(turns(F.legend[c])&&type!=='ship'&&type!=='start')F.legend[c].dir=faceOut(F,x,z);}
    set(F,x,z,c);
    if(type==='ship'){const free=i=>{const n=at(F,x+DX[i],z+DZ[i]);return inside(F,x+DX[i],z+DZ[i])&&GROUND.includes(n);},i=[1,3,2,0].find(i=>free(i)&&at(F,x+DX[i],z+DZ[i])!=='#')??[1,3,2,0].find(free);if(i!=null)set(F,x+DX[i],z+DZ[i],c);}
  });
  if(c){M.sel=[x,z];refresh();}
}
function carry(from,to){
  const F=M.F,cells=group(F,from[0],from[1]),dx=to[0]-from[0],dz=to[1]-from[1],c=at(F,from[0],from[1]),mine=(x,z)=>cells.some(p=>p[0]===x&&p[1]===z);
  if(!dx&&!dz)return;for(const[x,z]of cells){if(!inside(F,x+dx,z+dz)){say('That does not fit on the map.');return;}if(!mine(x+dx,z+dz)&&!GROUND.includes(at(F,x+dx,z+dz))){say('Something is already there.');return;}}
  edit(()=>{const left=cells.map(([x,z])=>under(F,x,z));cells.forEach(([x,z],i)=>set(F,x,z,left[i]));for(const[x,z]of cells)set(F,x+dx,z+dz,c);});M.sel=to;refresh();
}
function room(a){if(a.w<3||a.d<3){say('A room needs to be at least 3 by 3, with its walls.');draw();return;}
  edit(F=>{for(let z=a.z;z<a.z+a.d;z++)for(let x=a.x;x<a.x+a.w;x++){const edge=x===a.x||z===a.z||x===a.x+a.w-1||z===a.z+a.d-1,L=legend(F,at(F,x,z));if(edge){if(!(L&&(L.kind==='door'||L.kind==='terminal')))set(F,x,z,'#');}else if(!L||L.kind==='terminal')set(F,x,z,M.brush===','?',':'.');}});}
function pour(x,z){edit(F=>{const c=at(F,x,z);if(c===M.brush)return;const q=[[x,z]];set(F,x,z,M.brush);while(q.length){const[a,b]=q.pop();for(let i=0;i<4;i++){const n=[a+DX[i],b+DZ[i]];if(inside(F,...n)&&at(F,...n)===c){set(F,...n,M.brush);q.push(n);}}}});}
function clear(a,c){edit(F=>{for(let z=a.z;z<a.z+a.d;z++)for(let x=a.x;x<a.x+a.w;x++)set(F,x,z,c);});}
function lift(a,cut){const F=M.F,rows=Array.from({length:a.d},(_,i)=>[...F.grid[a.z+i].slice(a.x,a.x+a.w)]),lg={};for(const c of new Set(rows.flat()))if(legend(F,c))lg[c]=copy(F.legend[c]);
  M.clip={rows,legend:lg,cut};if(cut)clear(a,'#');M.area=null;refresh();say();}
function turnClip(){const c=M.clip,d=c.rows.length,w=c.rows[0].length;c.rows=Array.from({length:w},(_,z)=>Array.from({length:d},(_,x)=>c.rows[d-1-x][z]));for(const k in c.legend){const L=c.legend[k];if(turns(L)&&!isShip(L))L.dir=((L.dir==null?2:L.dir)+1)%4;}say('Turned. It is now '+d+' by '+w+'. Tap where the middle of the copy should go.');}
function flipClip(){const c=M.clip;c.rows.forEach(r=>r.reverse());for(const k in c.legend){const L=c.legend[k];if(turns(L)&&!isShip(L)&&(L.dir&1))L.dir=4-L.dir;}say('Mirrored. Tap where the middle of the copy should go.');}
// Puts the copied part down. The first time something that was cut out is put back it keeps its letter, so its events still find it. Copies get letters of their own.
function stamp(x,z){const c=M.clip,d=c.rows.length,w=c.rows[0].length,x0=x-(w>>1),z0=z-(d>>1);let full=false,cutoff=false;
  edit(F=>{const as={};for(const k in c.legend){const L=c.legend[k];if(c.cut&&!tilesOf(F,k).length&&(!F.legend[k]||F.legend[k].kind===L.kind)){as[k]=k;F.legend[k]=copy(L);continue;}
      if(L.kind==='start'){as[k]=null;continue;}const n=newLetter(F);if(!n){full=true;as[k]=null;continue;}F.legend[n]=copy(L);as[k]=n;}
    const ground0=c.rows.flat().includes(',')?',':'.';
    c.rows.forEach((r,j)=>r.forEach((ch,i)=>{if(!inside(F,x0+i,z0+j)){cutoff=true;return;}set(F,x0+i,z0+j,GROUND.includes(ch)?ch:as[ch]||(as[ch]===null?ground0:ch));}));
    for(const k in as)if(as[k]&&!tilesOf(F,as[k]).length&&!usesOf(F,as[k]).length)delete F.legend[as[k]];});
  if(c.cut)c.cut=false;say(full?'Some things were left out, because this floor has no letters left.':cutoff?'The part that did not fit on the map was left out.':'Done. Tap again for another copy, or finish.');}
function resize(l,t,r,b){const F=M.F,W=wide(F)+l+r,H=tall(F)+t+b;if(W>MAX||H>MAX){say('A floor can be up to '+MAX+' by '+MAX+'.');return;}if(W<MIN||H<MIN){say('A floor needs to be at least '+MIN+' by '+MIN+'.');return;}
  edit(()=>{let g=F.grid.slice();if(l)g=l>0?g.map(x=>'#'.repeat(l)+x):g.map(x=>x.slice(-l));if(r)g=r>0?g.map(x=>x+'#'.repeat(r)):g.map(x=>x.slice(0,r));if(t)g=t>0?[...Array(t).fill('#'.repeat(W)),...g]:g.slice(-t);if(b)g=b>0?[...g,...Array(b).fill('#'.repeat(W))]:g.slice(0,b);F.grid=g;});M.sel=M.area=null;M.s=0;shape();refresh();}
function trim(){const F=M.F,W=wide(F),H=tall(F),col=x=>F.grid.every(r=>r[x]==='#'),row=z=>/^#*$/.test(F.grid[z]);let l=0,r=0,t=0,b=0;while(l+1<W-MIN&&col(l)&&col(l+1))l++;while(r+1<W-l-MIN&&col(W-1-r)&&col(W-2-r))r++;while(t+1<H-MIN&&row(t)&&row(t+1))t++;while(b+1<H-t-MIN&&row(H-1-b)&&row(H-2-b))b++;if(l||r||t||b)resize(-l,-t,-r,-b);else say('There are no spare walls to take away.');}

/* ---------- what is wrong with the map ---------- */
function problems(F){
  const out=[],W=wide(F),H=tall(F),add=(t,p)=>out.push({t,p}),starts=[],reach=new Set(),q=[];
  // What an event can take away does not block the way for good.
  const gone=new Set((ed.C.events||[]).flatMap(e=>(e.do||[]).filter(s=>s.t==='remove'&&(s.floor||e.floor||F.id)===F.id).map(s=>s.key)));
  // Thin things do not block their tile, only its back edge. shut(x,z,i): do they stand between this tile and the next one in direction i?
  const past=L=>!!L&&L.kind==='prop'&&L.look==='scenery'&&L.place in D.PAST,backed=(x,z,i)=>{const c=inside(F,x,z)?at(F,x,z):'#',L=legend(F,c);return past(L)&&!gone.has(c)&&((L.dir|0)+2)%4===i;};
  const shut=(x,z,i)=>backed(x,z,i)||backed(x+DX[i],z+DZ[i],(i+2)%4);
  const blocks=(x,z)=>{const c=at(F,x,z),L=legend(F,c);return!inside(F,x,z)||c==='#'||c==='~'||!!L&&!gone.has(c)&&(solid(L)||L.kind==='door'&&!!L.stay||L.kind==='prop'&&L.look!=='crate'&&!past(L));};
  const go=(x,z)=>{const k=z*W+x;if(!blocks(x,z)&&!reach.has(k)){reach.add(k);q.push([x,z]);}};
  for(const c in F.legend)if(F.legend[c].kind==='start')starts.push(...tilesOf(F,c));
  if(!starts.length)add('There is no start, so the crew will appear in the top left corner.');else if(starts.length>1)add('There is more than one start. The crew uses the last one.',starts[0]);
  starts.forEach(p=>go(...p));
  // Events can also bring the crew to a letter: they arrive beside it.
  for(const c of ed.C.events||[])for(const s of c.do||[])if(s.t==='goto'&&s.floor===F.id&&s.at)for(const[x,z]of tilesOf(F,s.at))for(let i=0;i<4;i++)go(x+DX[i],z+DZ[i]);
  while(q.length){const[x,z]=q.pop();for(let i=0;i<4;i++)if(!shut(x,z,i))go(x+DX[i],z+DZ[i]);}
  const seen=new Set(),near=(x,z)=>reach.has(z*W+x)||DX.some((d,i)=>inside(F,x+d,z+DZ[i])&&reach.has((z+DZ[i])*W+x+d));
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){const c=at(F,x,z),L=legend(F,c);if(GROUND.includes(c)||seen.has(c))continue;
    if(!L){seen.add(c);add('The letter '+c+' is on the map but stands for nothing.',[x,z]);continue;}
    const flag=t=>{seen.add(c);add(label(L)+' '+t,[x,z]);};
    if(L.kind==='foes'&&!(L.group||[]).length)flag('has nobody in it.');
    else if(isShip(L)&&!L.model&&group(F,x,z).length!==2)flag('should cover two tiles side by side.');
    else if(L.kind==='terminal'&&!DX.some((d,i)=>!blocks(x+d,z+DZ[i])))flag('does not face open floor.');
    else if(starts.length&&!['scenery'].includes(L.look)&&!(L.kind==='mark'&&L.place)&&!near(x,z))flag('cannot be reached by walking from the start. That is fine if an event takes the crew there.');}
  let edge=null;for(let z=0;z<H&&!edge;z++)for(let x=0;x<W&&!edge;x++)if(!x||!z||x===W-1||z===H-1){const c=at(F,x,z);if(c==='.'||c===',')edge=[x,z];}
  if(edge)add('There is floor at the very edge of the map, without a wall or an open edge.',edge);
  return out;
}

/* ---------- the page ---------- */
// The parts beside the map are filled in again after each change. The map itself stays, so that drawing is never interrupted.
function refresh(){if(!M.els.panel||!M.els.panel.isConnected)return;square(M.F);bar();panel();lists();say(M.note&&!M.clip?M.note:'');M.note='';draw();}
function pickTool(t){M.tool=t;M.clip=null;M.area=null;M.note='';if(t!=='pick'){M.sel=null;if(adding())M.brush='.';}if(t==='area')M.sel=null;refresh();}
// With an empty tile selected, whatever is picked goes there straight away.
function pickBrush(b){const p=M.tool==='pick'&&M.sel&&GROUND.includes(at(M.F,...M.sel))?M.sel:null;useBrush(b);if(p&&adding())place(b.slice(4),...p);else if(p)edit(F=>set(F,...p,b));}
function useBrush(b){M.brush=b;M.clip=null;M.area=null;M.note='';if(b.length>1)M.tool='paint';else{M.sel=null;if(M.tool==='pick'||M.tool==='area'||M.tool==='room'&&b!=='.'&&b!==',')M.tool='paint';}refresh();}
function bar(){
  const p=pastOf(M.F),tog=(on,label,fn,...kids)=>h('button',{class:'tool'+(on?' on':''),'aria-pressed':on?'true':'false',onclick:fn},...kids,h('span',{},label));
  const small=(t,name,fn,off)=>h('button',{class:'btn alt sm','aria-label':name,title:name,onclick:fn,disabled:!!off},t);
  M.els.bar.replaceChildren(h('div',{class:'tools',role:'group','aria-label':'Tools'},Object.entries(TOOLS).map(([k,[n]])=>tog(M.tool===k&&!adding(),n,()=>pickTool(k)))),
    h('div',{class:'row'},small('Undo','Undo',()=>travel(M.F,-1),!p.i),small('Redo','Redo',()=>travel(M.F,1),p.i>=p.list.length-1),h('span',{style:'flex:1'}),small('−','Zoom out',()=>zoom(1/1.35)),small('+','Zoom in',()=>zoom(1.35)),small('Fit','Show the whole floor',()=>{fit();draw();})));
  const other=!GROUNDS[M.brush]&&!adding()&&M.F.legend[M.brush];
  M.els.brushes.replaceChildren(h('div',{class:'palette',role:'group','aria-label':'What to draw with'},
    Object.entries(GROUNDS).map(([c,n])=>tog(M.brush===c&&!['pick','area'].includes(M.tool),n,()=>pickBrush(c),icon('ground',c))),
    other?tog(true,nameOf(other)||label(other),()=>{},icon(typeOf(other))):null,
    Object.entries(THINGS).map(([k,[n]])=>tog(M.brush==='add:'+k&&M.tool==='paint',n,()=>pickBrush('add:'+k),icon(k)))));
}
const spot=p=>'column '+(p[0]+1)+', row '+(p[1]+1);
function panel(){
  const F=M.F,box=M.els.panel,sel=M.sel;box.hidden=false;
  if(M.clip){box.replaceChildren(h('h2',{},'Placing a copy'),h('div',{class:'row'},btn('Turn it',turnClip,'alt sm'),btn('Mirror it',flipClip,'alt sm'),btn('Finish',()=>{M.clip=null;refresh();},'sm')));return;}
  if(M.tool==='area'&&M.area){const a=M.area;box.replaceChildren(h('h2',{},'Selected: '+a.w+' by '+a.d),h('div',{class:'row'},btn('Copy',()=>lift(a),'sm'),btn('Cut and move',()=>lift(a,true),'alt sm'),btn('Clear to floor',()=>{M.area=null;clear(a,'.');},'alt sm'),btn('Clear to wall',()=>{M.area=null;clear(a,'#');},'alt sm')),h('p',{class:'hint'},'Cutting something out and putting it back once keeps its events. Copies start without any.'));return;}
  if(!sel||!inside(F,sel[0],sel[1])){M.sel=null;box.hidden=true;box.replaceChildren();return;}
  const[x,z]=sel,c=at(F,x,z),L=legend(F,c),n=L?tilesOf(F,c).length-group(F,x,z).length+1:0;
  if(!L){box.replaceChildren(h('h2',{},(GROUNDS[c]||'Unknown letter '+c)+', '+spot(sel)),(c==='.'||c===',')&&ed.canTry?h('div',{class:'row'},btn('Walk from here',()=>walk(sel),'alt sm')):null||h('p',{class:'hint'},'Pick something below the map to put it here.'));return;}
  const uses=usesOf(F,c),when={door:'bump',prop:'bump',mark:'step',foes:'meet',terminal:'terminal'}[L.kind];
  box.replaceChildren(...[h('h2',{},label(L)),
    h('p',{class:'hint'},'Letter '+c+', '+spot(sel)+'.'+(n>1?' It is in '+n+' places, and a change here changes them all.':'')),
    h('div',{class:'row'},turns(L)?btn('Turn',()=>{L.dir=isShip(L)?(L.dir?0:2):((L.dir==null?2:L.dir)+1)%4;ed.dirty();keep(F);refresh();},'alt sm'):null,
      n>1&&!isShip(L)?btn('Make this one separate',()=>edit(()=>{const k=newLetter(F);if(!k)return say('This floor has no letters left.');F.legend[k]=copy(L);set(F,x,z,k);}),'alt sm'):null,
      L.kind!=='start'&&!isShip(L)?btn('Paint more of it',()=>pickBrush(c),'alt sm'):null,
      btn('Take it away',()=>{const g=group(F,x,z),left=g.map(p=>under(F,...p));M.sel=null;edit(()=>g.forEach((p,i)=>set(F,p[0],p[1],left[i])));},'alt sm bad')),
    h('details',{open:!adding()},h('summary',{},'Change it'),h('div',{class:'form'},ed.legendForm(L).flat(Infinity))),
    when?h('div',{class:'sub'},h('div',{class:'row'},h('b',{},uses.length?'Events that use it':'No events use it yet'),btn('Add an event',()=>{const e={when,key:c,floor:F.id,once:L.kind!=='prop',do:[]};ed.C.events.push(e);ed.dirty();ed.openEvent(e);},'alt sm')),
      uses.map(e=>h('div',{class:'row'},h('span',{class:'hint',style:'flex:1;min-width:150px'},(D.TRIGGERS[e.when]||e.when)+', '+(e.do||[]).length+((e.do||[]).length===1?' step':' steps')),btn('Open',()=>ed.openEvent(e),'alt sm')))):null].filter(Boolean));
}
function lists(){
  const F=M.F,bad=problems(F),go=p=>{M.tool='pick';M.brush='.';M.clip=null;M.sel=p;refresh();show(...p);M.cv.scrollIntoView({block:'nearest'});};
  M.els.problems.replaceChildren(bad.length?h('div',{class:'found'},h('b',{class:'warn'},bad.length===1?'One thing to look at':bad.length+' things to look at'),bad.map(b=>h('div',{class:'row'},h('span',{style:'flex:1;min-width:180px'},b.t),b.p?btn('Show',()=>go(b.p),'alt sm'):null))):h('p',{class:'ok hint'},'The crew can reach everything on this floor.'));
  const all=Object.keys(F.legend);M.els.things.replaceChildren(h('h2',{},'On this floor'),...all.length?all.map(c=>{const L=F.legend[c],t=tilesOf(F,c);return h('div',{class:'item thing'},icon(typeOf(L)),h('span',{},h('b',{},label(L)),h('small',{},'Letter '+c+(t.length?t.length>1&&!isShip(L)?', on '+t.length+' tiles':'':', not on the map. An event may still use it'))),
    h('div',{class:'row'},t.length?btn('Show',()=>go(t[0]),'alt sm'):[btn('Place it',()=>{pickBrush(c);M.cv.scrollIntoView({block:'nearest'});},'alt sm'),sure('Delete',()=>{delete F.legend[c];ed.dirty();keep(F);refresh();})]));}):[h('p',{class:'hint'},'Nothing yet.')]);
  M.els.size.replaceChildren(h('p',{class:'hint'},'This floor is '+wide(F)+' by '+tall(F)+'. It can be up to '+MAX+' by '+MAX+'. Add or take away rows on any side:'),
    h('div',{class:'sides'},[['Left',v=>resize(v,0,0,0)],['Right',v=>resize(0,0,v,0)],['Top',v=>resize(0,v,0,0)],['Bottom',v=>resize(0,0,0,v)]].map(([n,f])=>h('div',{class:'row'},h('span',{style:'flex:1'},n),h('button',{class:'btn alt sm','aria-label':'Take one away: '+n,onclick:()=>f(-1)},'−'),h('button',{class:'btn alt sm','aria-label':'Add one: '+n,onclick:()=>f(1)},'+'),h('button',{class:'btn alt sm','aria-label':'Add five: '+n,onclick:()=>f(5)},'+5')))),
    h('div',{class:'row'},btn('Take away spare walls',trim,'alt sm')));
}
// Walks a copy of the floor in the game. from is a tile to start on instead of the start.
function walk(from){
  const S=copy(ed.S),C=S.chapters.find(c=>c.id===ed.C.id),F=C.floors.find(f=>f.id===M.F.id);S.start=C.id;C.start={floor:F.id};C.intro='';C.events=(C.events||[]).filter(e=>e.when!=='start');
  if(from){let c=Object.keys(F.legend).find(k=>F.legend[k].kind==='start');if(!c){c=newLetter(F);F.legend[c]={kind:'start',dir:2};}for(const[x,z]of tilesOf(F,c))set(F,x,z,under(F,x,z));set(F,from[0],from[1],c);}
  ed.tryFloor({story:S,act:C.id,floor:F.id});
}
function listen(cv){
  const down=new Map();let pinch=null;
  const px=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];},cell=p=>[Math.floor((p[0]-M.ox)/M.s),Math.floor((p[1]-M.oz)/M.s)],held=c=>[clamp(c[0],0,wide(M.F)-1),clamp(c[1],0,tall(M.F)-1)];
  const drop=()=>{const k=M.stroke;M.stroke=null;if(k&&k.grid)M.F.grid=k.grid;draw();};
  const line=(a,b)=>{const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),1);for(let i=0;i<=n;i++)set(M.F,Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n),M.brush);};
  cv.onpointerdown=e=>{
    e.preventDefault();cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId);}catch(x){}down.set(e.pointerId,px(e));M.cur=null;
    if(down.size===2){drop();const[a,b]=[...down.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2};return;}
    if(down.size>1)return;const p=px(e),c=cell(p),on=inside(M.F,...c),k=M.stroke={p,last:p,from:c,to:null,moved:false,pan:e.button>0};
    if(k.pan||M.clip||adding())return;
    if(M.tool==='pick'){if(on&&legend(M.F,at(M.F,...c)))k.carry=group(M.F,...c);else k.pan=true;}
    else if(M.tool==='paint'){k.grid=M.F.grid.slice();if(on)set(M.F,...c,M.brush);k.last=c;draw();}
    else if(M.tool!=='pour'){k.from=k.to=held(c);draw();}
  };
  cv.onpointermove=e=>{
    if(!down.has(e.pointerId))return;const p=px(e);down.set(e.pointerId,p);
    if(pinch){if(down.size<2)return;const[a,b]=[...down.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;M.ox+=x-pinch.x;M.oz+=z-pinch.z;zoom(d/pinch.d,x,z);pinch={d,x,z};return;}
    const k=M.stroke;if(!k)return;if(!k.moved&&Math.hypot(p[0]-k.p[0],p[1]-k.p[1])<7&&!k.grid)return;const c=cell(p);
    if(k.pan||(M.clip||adding()||M.tool==='pour')){const o=k.moved?k.last:k.p;M.ox+=p[0]-o[0];M.oz+=p[1]-o[1];k.last=p;k.moved=true;bound();draw();return;}
    k.moved=true;if(k.grid){line(k.last,c);k.last=c;draw();}else{k.to=held(c);draw();}
  };
  const up=e=>{
    if(!down.delete(e.pointerId))return;if(pinch){if(!down.size)pinch=null;return;}const k=M.stroke;M.stroke=null;if(!k)return;
    if(e.type==='pointercancel'){if(k.grid)M.F.grid=k.grid;draw();return;}
    const F=M.F,c=k.from,on=inside(F,...c);
    if(k.grid){const now=F.grid;F.grid=k.grid;edit(()=>{F.grid=now;});return;}
    if(k.pan&&e.button>0||k.moved&&(k.pan||M.clip||adding()||M.tool==='pour')){draw();return;}
    tap(c,on,k);
  };
  cv.onpointerup=up;cv.onpointercancel=up;cv.oncontextmenu=e=>e.preventDefault();
  const tap=(c,on,k)=>{
    if(M.clip){if(on)stamp(...c);return;}
    if(adding()){if(!on)return;if(legend(M.F,at(M.F,...c))){M.sel=c;refresh();}else place(M.brush.slice(4),...c);return;}
    if(M.tool==='pick'){if(k&&k.carry&&k.moved&&k.to){carry(c,k.to);return;}M.sel=on?c:null;refresh();return;}
    if(M.tool==='pour'){if(on)pour(...c);return;}
    if(M.tool==='paint'){if(on)edit(F=>set(F,...c,M.brush));return;}
    const a=rectOf(k.from,k.to);if(M.tool==='room')room(a);else if(M.tool==='box')clear(a,M.brush);else{M.area=a;refresh();}
  };
  cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&document.activeElement!==cv)return;e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-60,60)*.006),...px(e));},{passive:false});
  // Without a pointer: the arrows move over the tiles, and Enter or the space bar uses the tool. A box takes two corners.
  let corner=null;
  cv.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();travel(M.F,e.key.toLowerCase()==='y'||e.shiftKey?1:-1);return;}
    const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key),use=e.key==='Enter'||e.key===' ';if(e.key==='Escape'){corner=null;M.stroke=null;M.clip=null;refresh();return;}if(i<0&&!use)return;e.preventDefault();
    if(!M.cur)M.cur=M.sel||tilesOf(M.F,Object.keys(M.F.legend).find(c=>M.F.legend[c].kind==='start')||'.')[0]||[0,0];
    if(i>=0){M.cur=held([M.cur[0]+DX[i],M.cur[1]+DZ[i]]);if(corner)M.stroke={from:corner,to:M.cur};const X=M.ox+(M.cur[0]+.5)*M.s,Z=M.oz+(M.cur[1]+.5)*M.s,b=cv.getBoundingClientRect();if(X<10||Z<10||X>b.width-10||Z>b.height-10){M.ox=b.width/2-(M.cur[0]+.5)*M.s;M.oz=b.height/2-(M.cur[1]+.5)*M.s;bound();}
      const c=at(M.F,...M.cur),L=legend(M.F,c);M.els.live.textContent=(L?label(L):GROUNDS[c]||c)+', '+spot(M.cur);draw();return;}
    if(['box','room','area'].includes(M.tool)&&!M.clip&&!adding()){if(!corner){corner=M.cur;M.stroke={from:corner,to:corner};draw();M.els.live.textContent='First corner set. Move to the other corner and press Enter.';}else{const k={from:corner,to:M.cur};corner=null;M.stroke=null;tap(k.from,true,k);}return;}
    tap(M.cur,true);
  };
  cv.onblur=()=>{if(corner){corner=null;M.stroke=null;}draw();};cv.onfocus=draw;
}
let watch=null;
function view(F){
  if(M.F!==F){Object.assign(M,{F,tool:'pick',brush:'.',sel:null,area:null,clip:null,s:0,note:'',cur:null});}
  square(F);pastOf(F);M.stroke=null;const cv=M.cv=h('canvas',{class:'floormap',tabindex:'0',role:'application','aria-label':'Map of the floor. Arrow keys move over the tiles, Enter uses the tool.'});listen(cv);shape();
  M.els={note:h('p',{class:'hint',role:'status'}),live:h('p',{class:'sr','aria-live':'polite'}),bar:h('div',{class:'mapbar'}),brushes:h('div',{}),panel:h('section',{class:'picked'}),problems:h('div',{}),things:h('section',{}),size:h('div',{class:'mapbar'})};
  if(watch)watch.disconnect();watch=new ResizeObserver(()=>{if(!cv.isConnected){watch.disconnect();return;}if(M.s)bound();draw();});watch.observe(cv);
  const out=[h('section',{class:'mapbox'},h('div',{class:'row',style:'justify-content:space-between'},h('h2',{style:'margin:0;font-size:16px;color:var(--amber)'},'Map'),ed.canTry?btn('Walk this floor',()=>walk(),'sm'):null),M.els.bar,cv,M.els.note,M.els.live),h('section',{class:'mapdraw'},M.els.brushes),M.els.panel,sect('Check',M.els.problems),M.els.things,sect('Size',M.els.size)];
  // The parts are filled in once they are on the page.
  queueMicrotask(refresh);return out;
}
function changed(F){if(!F||M.F!==F)return;const L=M.sel&&legend(F,at(F,...M.sel));if(L&&L.place)lastPlace=L.look==='scenery'?L.place:lastPlace;const head=M.els.panel&&M.els.panel.querySelector('h2');if(head&&L)head.textContent=label(L);clearTimeout(later);later=setTimeout(()=>{keep(F);if(M.els.bar&&M.els.bar.isConnected&&ed.F===F){bar();lists();}},500);draw();}

/* ---------- every floor ---------- */
const shapePick=()=>h('select',{'aria-label':'Shape of the new floor'},Object.entries(SHAPES).map(([k,[n]])=>h('option',{value:k},n)));
function adder(C,done){const s=shapePick();return h('div',{class:'row adder'},s,btn('Add a floor',()=>{let i=1;while(C.floors.some(f=>f.id==='f'+i))i++;const f=make('f'+i,s.value);C.floors.push(f);done(f);},'sm'));}
function picker(stories,open){
  return stories.map(st=>sect(st.title||'Untitled story',(st.chapters||[]).map(c=>h('div',{class:'mapbar'},h('b',{},c.title||c.id),h('div',{class:'cards'},c.floors.map(f=>h('button',{class:'floorcard',onclick:()=>open(st,c,f)},thumb(f,120),h('span',{},f.name||f.id),h('small',{},wide(f)+' by '+tall(f))))),adder(c,f=>open(st,c,f,true))))));
}
return{view,changed,picker,adder,make,thumb,problems,M,SHAPES};
};
