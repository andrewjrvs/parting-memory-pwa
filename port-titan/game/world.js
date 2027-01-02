// What a floor looks like: walls, furniture, people, the view outside, and the overhead map.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- exploration world ---------- */
const world=new THREE.Scene();world.matrixAutoUpdate=false;world.fog=new THREE.Fog(0x0a1024,6,62);const worldSky=addSky(world);
worldSky.hemi=new THREE.HemisphereLight(0x9ab0e0,0x1a1c2a,.75);world.add(worldSky.hemi);{const l=worldSky.sun=new THREE.DirectionalLight(0xffe8c0,.45);l.position.set(40,60,-70);world.add(l);}
const groundM=lam(0xffffff),roofM=lam(0x8a8a90,{emissive:0x15161c});
const torchL=new THREE.PointLight(0xc0e0ff,1,18);world.add(torchL);
const wCam=new THREE.PerspectiveCamera(75,1,.08,600);wCam.rotation.order='YXZ';
const CELL=4,DX=[0,1,0,-1],DZ=[-1,0,1,0];
/* What is around a floor: the sky, the light and the colour of the ground. The world the floor is on decides, or the floor's own "view".
   sky: colours from straight up to the horizon, then below it. tint: the plates of the floor and the walls, as red, green and blue where 1 is the usual colour. */
const VIEWS={
  studio:{lamps:[0xfff0d0,0xffe2b0],sky:['#1a1420','#4a3040','#c07850','#ffd8a0'],below:'#6a4a3a',draw:'cave',stars:0,fog:0xd8c8b0,near:30,far:95,hemi:[0xfff6ea,0x9a8470,.9],sun:[0xfff0d8,.42],tint:[1.3,1.15,.95],home:'saturn',roof:0xe8dcc8,plain:true},
  saturn:{stars:.9,fog:0x0a1024,hemi:[0x9ab0e0,0x1a1c2a,.75],sun:[0xffe8c0,.45]},
  council:{lamps:[0xffdca0,0xffc870],sky:['#02040a','#060a18','#0c1228','#1a2040'],below:'#0a1024',draw:'cave',stars:0,fog:0x2a1c18,near:14,far:80,hemi:[0xffe8cc,0x6a4a3a,1],sun:[0xfff0d8,.55],tint:[1.5,1.15,.95],home:'saturn',roof:0x9a8470},
  wren:{lamps:[0xffd9a0,0xffb870],sky:['#010104','#03040a','#060814','#0a0e1c'],below:'#05070e',draw:'cave',stars:.9,fog:0x1a120c,near:14,far:70,hemi:[0xffe6c4,0x5a4030,1],sun:[0xffe8c8,.5],tint:[1.35,1.15,.95],home:'saturn',roof:0x8e7a64},
  arcade:{lamps:[0xff4ac8,0x38e0ff],sky:['#010104','#03040a','#060814','#0a0e1c'],below:'#05070e',draw:'cave',stars:.9,fog:0x140a28,near:12,far:64,hemi:[0xe4d8ff,0x74559e,1.05],sun:[0xffd8f0,.5],tint:[1,.8,1.5],home:'saturn',roof:0x4a4068},
  // "art" borrows the wall and the ground of other views
  salon:{lamps:[0xffdca0,0xffc870],sky:['#010104','#03040a','#060814','#0a0e1c'],below:'#05070e',draw:'cave',stars:.9,fog:0x2a1c18,near:16,far:90,hemi:[0xffe8cc,0x6a4a3a,1.02],sun:[0xfff0d8,.5],tint:[1.6,1.1,.85],home:'saturn',roof:0xb09878,art:['council','council']},
  winter:{lamps:[0xffe2a0,0xcfe8ff],sky:['#010104','#03040a','#060814','#0a0e1c'],below:'#05070e',draw:'cave',stars:.95,fog:0x0c1814,near:12,far:74,hemi:[0xcfe4e8,0x3a5030,.88],sun:[0xe8f4ff,.45],tint:[1.1,1.4,.9],home:'saturn',roof:0x8aa090,art:['venus','garden']},
  wreck:{lamps:[0x7fa8c8,0x5a7a90],sky:['#010104','#02030a','#04060e','#080c16'],below:'#04060c',draw:'cave',stars:1,fog:0x04070c,near:5,far:40,hemi:[0x8fb0cc,0x1c2836,.5],sun:[0xa8d0f0,.3],tint:[.75,.95,1.2],home:'saturn',roof:0x4a5a6a,art:['wren','wren']},
  kestrel:{lamps:[0xe4f6ff,0x7fe8ff],sky:['#010104','#03040a','#060814','#0a0e1c'],below:'#05070e',draw:'cave',stars:.9,fog:0x0c121e,near:16,far:80,hemi:[0xeaf2ff,0x4a5470,.98],sun:[0xfff4e4,.45],tint:[1.1,1.2,1.4],home:'saturn',roof:0xc0c8d4},
  comet:{lamps:[0xbff4ff,0x8fdcff],sky:['#010208','#03081a','#0a2038','#2a6a88'],below:'#0c2434',draw:'tail',stars:.95,fog:0x0e2836,near:10,far:80,hemi:[0xc8f0ff,0x1c3644,.85],sun:[0xf0ffff,.5],tint:[.85,1.15,1.35],home:'uranus'},
  sea:{lamps:[0xffe08a,0xff5a3a],sky:['#0a0e16','#18222e','#2c3c48','#54686c'],below:'#101c24',draw:'waves',stars:0,fog:0x22303a,near:8,far:70,hemi:[0xb8ccd8,0x24303a,.95],sun:[0xd8f0ff,.4],tint:[1.05,1.15,1.2],home:'earth'},
  deep:{lamps:[0xff9a3a,0xff5a1a],dark:true,near:8,far:64,sky:['#0a0302','#180603','#3a0e04','#a83408'],below:'#d84a08',draw:'cave',stars:0,fog:0x3a1006,hemi:[0xffb070,0x8a3010,1.05],sun:[0xffa050,.45],tint:[1.7,.9,.6],roof:0x7a4a34},
  mercury:{lamps:[0xff8a3a,0xffd070],sky:['#020204','#0a0608','#3a1a10','#ff9a40'],below:'#2a130a',draw:'crags',stars:.9,fog:0x2a150c,hemi:[0xe8b890,0x2a1408,.72],sun:[0xffb060,.9],tint:[1.55,1.2,.95],planet:'sun',at:[210,58,-300],size:300},
  venus:{lamps:[0xffe2a0,0xff9ac0],sky:['#8a5a1c','#c88a34','#f0c468','#ffe8a8'],below:'#a87428',draw:'balloons',stars:0,fog:0xc89040,hemi:[0xffe8b8,0x7a5020,1],sun:[0xfff0c0,.6],tint:[2.05,1.6,1.05]},
  garden:{lamps:[0xffe2a0,0xff9ac0],sky:['#8a5a1c','#c88a34','#f0c468','#ffe8a8'],below:'#a87428',draw:'balloons',stars:0,fog:0xc89040,hemi:[0xffe8b8,0x7a5020,1],sun:[0xfff0c0,.6],tint:[1.2,1.5,.75],home:'venus'},
  earth:{lamps:[0xfff4dc,0x9fd0ff],sky:['#1a4a8c','#3f82c8','#9cc8e8','#e8eee8'],below:'#8098a8',draw:'towers',stars:0,fog:0x8fb0c8,hemi:[0xe0f0ff,0x506070,1.02],sun:[0xfff4e0,.65],tint:[1.6,1.55,1.35]},
  // "shore" is the outdoors: walls are dunes, open edges are the sea without a railing, and there are no lamps
  beach:{shore:true,sky:['#1f6fc0','#4aa0e0','#9fd6f2','#fdf3dc'],below:'#2f9fb8',draw:'coast',stars:0,fog:0xcfe8ee,near:40,far:190,hemi:[0xf0f6ff,0xc8a878,.8],sun:[0xfff0d0,.5],tint:[1.9,1.65,1.2],home:'earth'},
  mars:{lamps:[0xffb050,0x5fd0c0],sky:['#3a1a14','#7a3820','#c8703c','#f0b078'],below:'#7a3418',draw:'mesas',stars:.12,fog:0x8a4020,hemi:[0xffc8a0,0x5a2410,.92],sun:[0xffe0c0,.6],tint:[2,.98,.62],planet:'sun',at:[-150,130,-300],size:90},
  jupiter:{lamps:[0xffb45a,0xff7a3a],sky:['#1a0e14','#4a2a24','#a8683c','#e0a870'],below:'#6a3a22',draw:'storm',stars:.35,fog:0x5a3420,hemi:[0xffd0a0,0x3a2018,.85],sun:[0xffd8b0,.5],tint:[1.9,1.35,1]},
mine:{lamps:[0xffc070,0xff9a4a],dark:true,near:5,far:44,sky:['#060302','#0a0604','#120a06','#1c0f08'],below:'#140c08',draw:'cave',stars:0,fog:0x1a100a,hemi:[0xffd0a0,0x5a3a24,.95],sun:[0xffc890,.3],tint:[1.2,.86,.6],roof:0x7a5e48},
  archive:{lamps:[0xffe2a8,0xffc870],dark:true,near:5,far:44,sky:['#060504','#0a0806','#120e0a','#1c1610'],below:'#14100a',draw:'cave',stars:0,fog:0x1c160e,hemi:[0xffe6c0,0x5a4a34,.95],sun:[0xffe0b0,.3],tint:[1.15,1,.75],roof:0x807460},
  uranus:{lamps:[0xdffcff,0x9fe8f0],sky:['#5fa8b4','#8ccad0','#bfe6e6','#e6f6f2'],below:'#9accd0',draw:'tilt',stars:0,fog:0xa8d4d8,hemi:[0xeafcff,0x5a7a80,1],sun:[0xf4ffff,.55],tint:[1.35,1.6,1.65]},
  umbriel:{lamps:[0xbfe8ff,0xff5a4a],sky:['#010104','#020308','#05080f','#0c1420'],below:'#0a0e16',draw:'darkmoon',stars:.95,fog:0x070a12,near:8,far:70,hemi:[0x9fc8dc,0x14181f,.62],sun:[0xa8f0f4,.5],tint:[.62,.7,.82],home:'uranus'},
  camp:{lamps:[0xdfe8ff,0xff5a4a],sky:['#010104','#020308','#05080f','#0c1420'],below:'#0a0e16',draw:'darkmoon',stars:.95,fog:0x0a0c12,hemi:[0xb8c4d4,0x2a2c36,.95],sun:[0xa8f0f4,.35],tint:[.95,.95,1.05],home:'uranus',roof:0x74767e},
  // Underlight: a town under the ice of Enceladus, lit from below by what swims there. abyss: the bottom of that sea. ward: a white room
  underlight:{lamps:[0xffd9a0,0xffc078],sky:['#0e3038','#0a2a36','#0e4454','#2a8c9c'],below:'#4ac4cc',draw:'ice',stars:0,fog:0x0c3a46,near:14,far:92,hemi:[0xa8dce4,0x2c7c88,.98],sun:[0xd8f8ff,.34],tint:[.95,1.15,1.2],home:'neptune',roof:0x6a8890,art:['comet','neptune']},
  abyss:{lamps:[0x3fb8d0,0x2a8cb0],dark:true,near:4,far:46,sky:['#000102','#00040a','#010a14','#04202c'],below:'#020c14',draw:'cave',stars:0,fog:0x020d16,hemi:[0x5a9cb4,0x082028,.66],sun:[0x8fe0ff,.24],tint:[.5,.85,1],home:'neptune',roof:0x2a4450,art:['neptune','comet']},
  ward:{lamps:[0xf4fcff,0xe0f4ff],sky:['#dfeef2','#e8f4f6','#f2fafa','#ffffff'],below:'#cfe4ea',draw:'cave',stars:0,fog:0xe0eef2,near:22,far:80,hemi:[0xffffff,0xa8bcc4,1],sun:[0xffffff,.4],tint:[1.7,1.85,1.95],home:'neptune',roof:0xe4eef0,art:['kestrel','kestrel']},
  neptune:{lamps:[0x4fffe8,0xffa050],sky:['#0c3a48','#06222e','#031219','#0a3a4a'],below:'#02080c',draw:'ice',stars:0,fog:0x041a22,hemi:[0x70c8d8,0x06181e,.72],sun:[0x9ff0ff,.3],tint:[.62,1.1,1.1]}};
const viewArt={},viewStuff={};let viewSet='saturn';
// The walls and the ground of a world, drawn once: [wall, ground, how many times the ground repeats on one tile]. One wall picture covers one side of a wall tile.
function viewPlates(id){
  if(viewStuff[id])return viewStuff[id];let q=11;const N=()=>{q=q*16807%2147483647;return q/2147483647;};
  const tex=(w,h,fn)=>{const t=canvasTex(w,h,g=>fn(g,w,h));t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
  const speck=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=N()<.5?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a*.6})`;g.fillRect(N()*w,N()*h,1+2*N(),1+2*N());}};
  const rivets=(g,c,pts,r)=>{for(const[x,y]of pts){g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(x+1,y+1.5,r,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}};
  const shade=(g,x,y,w,h)=>{g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,w,3);g.fillRect(x,y,3,h);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+h-3,w,3);g.fillRect(x+w-3,y,3,h);};
  const W={
    arcade(g,w,h){const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#1a1040');k.addColorStop(1,'#34195e');g.fillStyle=k;g.fillRect(0,0,w,h);for(const x of[0,64,128,192]){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x+3,0,58,196);}
      ['#ff2e7e','#ff8a2a','#ffd23a','#38e0ff'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,150+i*9,w,6);});g.fillStyle='#0e0a20';g.fillRect(0,196,w,60);g.fillStyle='#4a3a7a';g.fillRect(0,196,w,4);speck(g,w,h,300,.05);},
    mercury(g,w,h){g.fillStyle='#4a3226';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*64;g.fillStyle=['#6e4630','#7c5036','#64402e','#744a34'][i];g.fillRect(x+2,4,60,170);shade(g,x+2,4,60,170);rivets(g,'#a87850',[[x+10,14],[x+54,14],[x+10,164],[x+54,164],[x+10,88],[x+54,88]],3);}
      g.fillStyle='#ff9a3a';g.fillRect(0,176,w,7);g.fillStyle='#221814';g.fillRect(0,186,w,70);for(let x=-60;x<w;x+=36){g.fillStyle='#d8952a';g.beginPath();g.moveTo(x,256);g.lineTo(x+18,256);g.lineTo(x+48,226);g.lineTo(x+30,226);g.fill();}for(let i=0;i<26;i++){g.fillStyle='rgba(30,12,4,.22)';g.fillRect(N()*w,10+80*N(),2+4*N(),40+70*N());}},
    venus(g,w,h){g.fillStyle='#e6d3ae';g.fillRect(0,0,w,h);speck(g,w,h,500,.05);for(const x of[0,128]){g.fillStyle='#b98f52';g.beginPath();g.moveTo(x+16,220);g.lineTo(x+16,92);g.arc(x+64,92,48,Math.PI,0);g.lineTo(x+112,220);g.fill();const k=g.createLinearGradient(0,44,0,220);k.addColorStop(0,'#7a3550');k.addColorStop(1,'#4a2038');g.fillStyle=k;g.beginPath();g.moveTo(x+24,220);g.lineTo(x+24,92);g.arc(x+64,92,40,Math.PI,0);g.lineTo(x+104,220);g.fill();
        g.strokeStyle='rgba(240,205,130,.55)';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.arc(x+64,120+i*30,12+i*2,0,TAU);g.stroke();}}
      g.fillStyle='#d9a441';g.fillRect(0,0,w,14);g.fillRect(0,220,w,8);g.fillStyle='#fff2c8';g.fillRect(0,16,w,4);g.fillStyle='#c8ad7c';g.fillRect(0,228,w,28);},
    studio(g,w,h){g.fillStyle='#e6dac6';g.fillRect(0,0,w,h);speck(g,w,h,300,.03);const k=g.createLinearGradient(0,24,0,168);k.addColorStop(0,'#fff2d8');k.addColorStop(.6,'#f2cfa4');k.addColorStop(1,'#d8a888');for(const x of[14,142]){g.fillStyle='#8a6444';g.fillRect(x-5,19,110,154);g.fillStyle=k;g.fillRect(x,24,100,144);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(x+14,168);g.lineTo(x+54,24);g.lineTo(x+76,24);g.lineTo(x+36,168);g.fill();g.fillStyle='#8a6444';g.fillRect(x+48,24,4,144);g.fillRect(x,94,100,4);}
      g.fillStyle='#a87c54';g.fillRect(0,206,w,50);for(let i=0;i<8;i++){g.fillStyle=i%2?'#b0845a':'#a27650';g.fillRect(i*32+1,210,30,42);}g.fillStyle='#7a5638';g.fillRect(0,204,w,5);g.fillStyle='#7a5638';g.fillRect(0,0,w,7);},
    wren(g,w,h){g.fillStyle='#5a4634';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*64;g.fillStyle=['#8a7258','#82694e','#907860','#866e54'][i];g.fillRect(x+2,12,60,150);shade(g,x+2,12,60,150);rivets(g,'#c8a878',[[x+9,20],[x+55,20],[x+9,154],[x+55,154]],2.5);}for(const[x,y,c]of[[20,60,'#e8e0c8'],[88,44,'#7ab0c8'],[104,84,'#e0b0a0'],[214,58,'#c8d8a0']]){g.save();g.translate(x,y);g.rotate(.1*(N()-.5));g.fillStyle=c;g.fillRect(0,0,30,24);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(4,6,20,2);g.fillRect(4,12,14,2);g.fillStyle='#c83a2a';g.fillRect(13,-2,4,4);g.restore();}
      g.fillStyle='#b8783a';g.fillRect(0,168,w,9);g.fillStyle='#3a5a5c';g.fillRect(0,180,w,60);for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x,180,2,60);}g.fillStyle='#2a2018';g.fillRect(0,240,w,16);g.fillStyle='#c88a4a';g.fillRect(0,3,w,5);speck(g,w,h,500,.07);},
    kestrel(g,w,h){g.fillStyle='#6c7688';g.fillRect(0,0,w,h);for(const x of[0,128]){const k=g.createLinearGradient(0,10,0,166);k.addColorStop(0,'#c4ccd6');k.addColorStop(1,'#a4aebc');g.fillStyle=k;g.fillRect(x+3,12,122,152);shade(g,x+3,12,122,152);g.fillStyle='rgba(40,52,74,.16)';g.fillRect(x+16,26,96,124);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+20,30,88,116);rivets(g,'#dfe6ee',[[x+10,20],[x+118,20],[x+10,156],[x+118,156]],2.5);}
      for(let i=0;i<5;i++){g.fillStyle='rgba(50,62,86,.5)';g.fillRect(34,46+i*7,40,3);}g.fillStyle='#24304a';g.fillRect(168,48,48,26);g.fillStyle='#6fe4f4';for(const[y,l]of[[54,30],[60,20],[66,26]])g.fillRect(174,y,l,2.5);g.fillStyle='#e07c34';g.fillRect(0,172,w,8);g.fillStyle='#2c3850';g.fillRect(0,184,w,56);for(let x=0;x<w;x+=32){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+2,188,28,48);}g.fillStyle='#8ff0fa';g.fillRect(0,241,w,3);g.fillStyle='#161c2a';g.fillRect(0,244,w,12);g.fillStyle='#dfe6ee';g.fillRect(0,2,w,6);speck(g,w,h,300,.03);},
    comet(g,w,h){g.fillStyle='#5a90a6';g.fillRect(0,0,w,h);for(let i=0;i<110;i++){const x=N()*w,y=N()*h,r=14+40*N(),v=N();g.fillStyle=v<.4?'rgba(20,60,84,.3)':v<.8?'rgba(220,250,255,.22)':'rgba(120,220,240,.25)';for(const d of[0,w,-w]){g.beginPath();g.moveTo(x+d-r*.3,y-r);g.lineTo(x+d+r*.5,y-r*.3);g.lineTo(x+d+r*.2,y+r);g.lineTo(x+d-r*.6,y+r*.3);g.fill();}}for(let i=0;i<14;i++){g.strokeStyle='rgba(240,255,255,.5)';g.lineWidth=1.3;let x=N()*w,y=N()*h;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=30*N()-15;y+=22*N();g.lineTo(x,y);}g.stroke();}speck(g,w,h,500,.08);},
    sea(g,w,h){g.fillStyle='#38464e';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#50626a':'#586a72';g.fillRect(i*32+2,0,28,176);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(i*32+5,0,4,176);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(i*32+24,0,5,176);}for(let i=0;i<22;i++){const x=N()*w,y=20+120*N();g.fillStyle='rgba(168,84,38,.4)';g.beginPath();g.ellipse(x,y,5+6*N(),4,0,0,TAU);g.fill();g.fillRect(x-2,y,3,30+50*N());}
      g.fillStyle='#e8c020';g.fillRect(0,178,w,26);for(let x=-30;x<w;x+=32){g.fillStyle='#181c20';g.beginPath();g.moveTo(x,204);g.lineTo(x+16,204);g.lineTo(x+42,178);g.lineTo(x+26,178);g.fill();}g.fillStyle='#2a343a';g.fillRect(0,206,w,50);rivets(g,'#9ab0b8',[16,48,80,112,144,176,208,240].map(x=>[x,230]),3.5);speck(g,w,h,600,.09);},
    deep(g,w,h){g.fillStyle='#2e1a14';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=N()*w,y=N()*h,r=12+30*N(),v=N();g.fillStyle=v<.5?'rgba(14,6,4,.4)':'rgba(120,66,46,.28)';for(const d of[0,w,-w]){g.beginPath();g.moveTo(x+d-r,y+r*.4);g.lineTo(x+d-r*.2,y-r*.7);g.lineTo(x+d+r*.8,y-r*.3);g.lineTo(x+d+r*.6,y+r*.7);g.fill();}}for(let i=0;i<13;i++){let x=N()*w,y=60+N()*196;const P=[[x,y]];for(let j=0;j<5;j++){x+=36*N()-18;y+=12+20*N();P.push([x,y]);}for(const[c,l]of[['rgba(255,80,10,.35)',9],['#ff7a1a',4],['#ffd070',1.6]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();P.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.stroke();}}
      for(const x of[0,128]){g.fillStyle='#4a3a34';g.fillRect(x,0,16,h);shade(g,x,0,16,h);rivets(g,'#a87a5a',[20,80,140,200].map(y=>[x+8,y]),3);}speck(g,w,h,500,.1);},
    earth(g,w,h){g.fillStyle='#b9b6ab';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let i=-1;i<3;i++){const x=i*128+(y%2)*64,v=182+22*N()|0;g.fillStyle=`rgb(${v},${v-3},${v-14})`;g.fillRect(x+2,y*64+2,124,60);shade(g,x+2,y*64+2,124,60);}speck(g,w,h,700,.06);
      for(const x of[36,156]){g.fillStyle='#6a6f78';g.fillRect(x-6,36,76,140);const k=g.createLinearGradient(0,40,0,170);k.addColorStop(0,'#9fd0f0');k.addColorStop(1,'#41688c');g.fillStyle=k;g.fillRect(x,42,64,128);g.fillStyle='#6a6f78';g.fillRect(x+30,42,4,128);g.fillRect(x,82,64,4);g.fillRect(x,124,64,4);g.fillStyle='#d8d5ca';g.fillRect(x-10,176,84,9);}g.fillStyle='#7c7a72';g.fillRect(0,238,w,18);},
    beach(g,w,h){g.fillStyle='#dcc28e';g.fillRect(0,0,w,h);speck(g,w,h,2600,.08);},
    mars(g,w,h){g.fillStyle='#7c3a20';g.fillRect(0,0,w,h);for(let y=0;y<12;y++)for(let i=-1;i<6;i++){const x=i*52+(y%2)*26,k=.82+.36*N();g.fillStyle=`rgb(${178*k|0},${92*k|0},${54*k|0})`;g.fillRect(x+1.5,y*21.4+1.5,49,18.6);}g.fillStyle='rgba(226,170,120,.9)';g.fillRect(0,86,w,34);for(let x=0;x<w;x+=32){g.fillStyle='#2f7a7a';g.beginPath();g.moveTo(x,118);g.lineTo(x+16,90);g.lineTo(x+32,118);g.fill();g.fillStyle='#8c2c1c';g.beginPath();g.moveTo(x+10,118);g.lineTo(x+16,107);g.lineTo(x+22,118);g.fill();}
      g.fillStyle='#e2b078';g.fillRect(0,0,w,10);speck(g,w,h,900,.09);const k=g.createLinearGradient(0,190,0,h);k.addColorStop(0,'rgba(200,110,60,0)');k.addColorStop(1,'rgba(200,110,60,.75)');g.fillStyle=k;g.fillRect(0,190,w,66);},
    jupiter(g,w,h){g.fillStyle='#2e2420';g.fillRect(0,0,w,h);for(const x of[0,128]){g.fillStyle='#5c4632';g.fillRect(x+22,8,84,222);shade(g,x+22,8,84,222);g.fillStyle='#4c3828';g.fillRect(x+34,24,60,80);g.fillRect(x+34,130,60,86);shade(g,x+34,24,60,80);shade(g,x+34,130,60,86);g.fillStyle='#a87a3c';g.fillRect(x-12,0,26,h);g.fillStyle='rgba(255,220,150,.35)';g.fillRect(x-6,0,5,h);rivets(g,'#e0b060',[20,60,100,140,180,220].map(y=>[x+1,y]),5);}g.fillStyle='#a87a3c';g.fillRect(230,0,26,h);
      g.fillStyle='#ffb45a';g.fillRect(0,113,w,7);g.fillStyle='#a87a3c';g.fillRect(0,0,w,9);g.fillRect(0,238,w,18);rivets(g,'#e0b060',[30,64,98,158,192,226].map(x=>[x,247]),4);speck(g,w,h,500,.08);},
    council(g,w,h){g.fillStyle='#4a2a22';g.fillRect(0,0,w,h);for(const x of[0,128]){const k=g.createLinearGradient(x,0,x+128,0);k.addColorStop(0,'#7a4632');k.addColorStop(.5,'#8c543a');k.addColorStop(1,'#74402e');g.fillStyle=k;g.fillRect(x+12,18,104,140);shade(g,x+12,18,104,140);g.fillStyle='#64382a';g.fillRect(x+26,32,76,112);shade(g,x+26,32,76,112);g.strokeStyle='#d9a441';g.lineWidth=3;g.beginPath();g.arc(x+64,88,24,0,TAU);g.stroke();g.fillStyle='#d9a441';for(let i=0;i<8;i++){g.beginPath();g.arc(x+64+24*Math.cos(i*TAU/8),88+24*Math.sin(i*TAU/8),4.5,0,TAU);g.fill();}g.fillStyle='#e8c060';g.fillRect(x-5,0,10,h);}
      g.fillStyle='#e8c060';g.fillRect(251,0,5,h);g.fillStyle='#d9a441';g.fillRect(0,0,w,10);g.fillRect(0,168,w,7);g.fillStyle='#2a3a5c';g.fillRect(0,178,w,58);for(let x=8;x<w;x+=32){g.fillStyle='#34487060';g.fillRect(x,184,20,46);}g.fillStyle='#d9a441';g.fillRect(0,236,w,5);g.fillStyle='#38201a';g.fillRect(0,241,w,15);speck(g,w,h,400,.05);},
    garden(g,w,h){W.venus(g,w,h);},
    archive(g,w,h){g.fillStyle='#4a3a28';g.fillRect(0,0,w,h);for(let y=0;y<6;y++)for(let x=0;x<4;x++){const X=x*64+4,Y=y*40+8,k=.8+.35*N();g.fillStyle=`rgb(${128*k|0},${100*k|0},${62*k|0})`;g.fillRect(X,Y,57,34);shade(g,X,Y,57,34);g.fillStyle='#e6dcc0';g.fillRect(X+14,Y+6,29,9);g.fillStyle='#5a4c38';g.fillRect(X+17,Y+9,10+12*N(),2);g.fillStyle='#c8a050';g.fillRect(X+22,Y+21,13,5);if(N()<.16){g.fillStyle='#160e08';g.fillRect(X+3,Y+3,51,28);for(let j=0;j<5;j++){g.fillStyle=['#e8e0c8','#cfc4a4'][j%2];g.fillRect(X+8+j*8,Y+9+6*N(),7,22-6*N());}}}
      g.fillStyle='#2e2418';g.fillRect(0,0,w,7);g.fillRect(0,248,w,8);speck(g,w,h,500,.08);},
    mine(g,w,h){g.fillStyle='#4a362a';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=N()*w,y=N()*h,r=10+26*N(),v=N();g.fillStyle=v<.4?'rgba(20,10,6,.32)':v<.8?'rgba(150,104,72,.22)':'rgba(196,130,84,.16)';for(const d of[0,w,-w]){g.beginPath();g.moveTo(x+d-r,y+r*.3);g.lineTo(x+d-r*.3,y-r*.6);g.lineTo(x+d+r*.8,y-r*.35);g.lineTo(x+d+r,y+r*.45);g.lineTo(x+d+r*.1,y+r*.7);g.fill();}}
      for(let i=0;i<9;i++){g.strokeStyle='rgba(255,140,60,.5)';g.lineWidth=1.5;let x=N()*w,y=N()*h;g.beginPath();g.moveTo(x,y);for(let j=0;j<3;j++){x+=20*N()-10;y+=16*N();g.lineTo(x,y);}g.stroke();}speck(g,w,h,900,.12);for(const x of[0,112,226]){g.fillStyle='#6a4628';g.fillRect(x,0,30,h);shade(g,x,0,30,h);for(let j=0;j<7;j++){g.fillStyle='rgba(30,14,6,.35)';g.fillRect(x+4+22*N(),0,1.5,h);}}g.fillStyle='#7a5230';g.fillRect(0,4,w,30);shade(g,0,4,w,30);rivets(g,'#2a1a10',[[14,18],[126,18],[242,18]],4);},
    uranus(g,w,h){g.fillStyle='#d4e2e2';g.fillRect(0,0,w,h);for(const x of[0,64,128,192]){g.fillStyle='#e2eeec';g.fillRect(x+2,14,60,160);shade(g,x+2,14,60,160);}g.fillStyle='#4a98a4';g.fillRect(0,182,w,10);g.fillStyle='#bccccc';g.fillRect(0,196,w,60);g.fillStyle='#8aa0a4';for(let x=0;x<w;x+=16)g.fillRect(x,200,2,52);
      for(const x of[64,192]){g.save();g.translate(x,92);g.rotate(1.7);g.strokeStyle='#5fb4be';g.lineWidth=4;g.beginPath();g.ellipse(0,0,40,9,0,0,TAU);g.stroke();g.fillStyle='#8fd4da';g.beginPath();g.arc(0,0,20,0,TAU);g.fill();g.beginPath();g.ellipse(0,0,40,9,0,0,Math.PI);g.stroke();g.restore();}g.fillStyle='#8aa0a4';g.fillRect(0,0,w,9);speck(g,w,h,250,.04);},
    umbriel(g,w,h){g.fillStyle='#2c323c';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=N()*w,y=N()*h,r=14+34*N(),v=N();g.fillStyle=v<.45?'rgba(8,10,16,.34)':v<.8?'rgba(110,130,150,.16)':'rgba(150,215,225,.12)';for(const d of[0,w,-w]){g.beginPath();g.moveTo(x+d-r,y+r*.5);g.lineTo(x+d-r*.2,y-r);g.lineTo(x+d+r*.7,y-r*.4);g.lineTo(x+d+r*.9,y+r*.6);g.fill();}}for(let i=0;i<10;i++){g.strokeStyle='rgba(150,225,235,.28)';g.lineWidth=1.4;let x=N()*w,y=N()*h;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=26*N()-13;y+=22*N();g.lineTo(x,y);}g.stroke();}speck(g,w,h,600,.1);},
    camp(g,w,h){g.fillStyle='#4a4e58';g.fillRect(0,0,w,h);for(let y=0;y<3;y++)for(let i=0;i<2;i++){const k=.9+.2*N();g.fillStyle=`rgb(${92*k|0},${97*k|0},${108*k|0})`;g.fillRect(i*128+2,y*60+2,124,56);shade(g,i*128+2,y*60+2,124,56);rivets(g,'#a0a8b4',[[i*128+12,y*60+12],[i*128+116,y*60+12],[i*128+12,y*60+48],[i*128+116,y*60+48]],2.5);}g.fillStyle='#8c1f2c';g.fillRect(0,184,w,12);g.fillStyle='#30343e';g.fillRect(0,200,w,56);for(let i=0;i<20;i++){g.fillStyle='rgba(10,12,18,.2)';g.fillRect(N()*w,20*N(),2+3*N(),60+110*N());}speck(g,w,h,700,.08);},
    neptune(g,w,h){g.fillStyle='#24505a';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle=i%2?'#2c5e68':'#285662';g.fillRect(0,i*52,w,49);shade(g,0,i*52,w,49);}for(const x of[64,192]){g.fillStyle='#8aa0a4';g.beginPath();g.arc(x,106,46,0,TAU);g.fill();rivets(g,'#d0e0e2',[0,1,2,3,4,5,6,7].map(i=>[x+40*Math.cos(i*TAU/8),106+40*Math.sin(i*TAU/8)]),3.5);const k=g.createRadialGradient(x-8,94,4,x,106,34);k.addColorStop(0,'#5ee0e0');k.addColorStop(.6,'#0f6a7c');k.addColorStop(1,'#042833');g.fillStyle=k;g.beginPath();g.arc(x,106,34,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(x-13,92,9,5,-.6,0,TAU);g.fill();}
      g.fillStyle='#e0702a';g.fillRect(0,182,w,9);for(let i=0;i<18;i++){g.fillStyle='rgba(6,30,34,.3)';g.fillRect(N()*w,190+20*N(),3+5*N(),70);}speck(g,w,h,400,.07);}},
  F={
    // the carpet
    arcade(g,w,h){g.fillStyle='#1c1238';g.fillRect(0,0,w,h);speck(g,w,h,2600,.09);const C=['#ff3a8c','#38d8ff','#ffc832','#7de85a'],on=(x,y,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);fn();g.restore();};g.lineCap=g.lineJoin='round';
      for(let i=0;i<4;i++)on(40+i*58,[52,196,70,206][i],i*1.9,()=>{g.strokeStyle=C[i];g.lineWidth=5;g.beginPath();g.moveTo(-26,0);for(let j=1;j<5;j++)g.lineTo(-26+j*13,j%2?-11:11);g.stroke();});
      for(const[x,y,i]of[[104,124,0],[216,132,2]])on(x,y,-.4,()=>{g.fillStyle=C[i];g.beginPath();g.arc(0,0,13,0,TAU);g.fill();g.strokeStyle=C[i+1];g.lineWidth=4;g.beginPath();g.ellipse(0,0,25,7,0,0,TAU);g.stroke();});
      for(let i=0;i<9;i++)on(20+(i*83)%220,18+(i*137)%222,i*2.3,()=>{g.strokeStyle=C[(i+1)%4];g.lineWidth=3;g.beginPath();if(i%3)g.arc(0,0,7,0,i%3===1?TAU:Math.PI);else{g.moveTo(-8,6);g.lineTo(8,6);g.lineTo(0,-8);g.closePath();}g.stroke();});},
    mercury(g,w,h){g.fillStyle='#4c3a30';g.fillRect(0,0,w,h);g.fillStyle='#241a16';for(let y=0;y<16;y++)for(let x=0;x<8;x++)g.fillRect(x*32+(y%2)*16+4,y*16+5,22,6);g.fillStyle='#7a5a44';g.fillRect(0,0,w,7);g.fillRect(0,0,7,h);speck(g,w,h,500,.1);},
    venus(g,w,h){g.fillStyle='#d9c49c';g.fillRect(0,0,w,h);g.fillStyle='#b58d68';for(const[x,y]of[[128,128],[0,0],[256,0],[0,256],[256,256]]){g.beginPath();g.moveTo(x,y-90);g.lineTo(x+90,y);g.lineTo(x,y+90);g.lineTo(x-90,y);g.fill();}g.strokeStyle='#e8d29a';g.lineWidth=4;g.strokeRect(0,0,w,h);for(let i=0;i<16;i++){g.strokeStyle='rgba(255,250,235,.25)';g.lineWidth=1.5;g.beginPath();g.moveTo(N()*w,N()*h);g.quadraticCurveTo(N()*w,N()*h,N()*w,N()*h);g.stroke();}},
    council(g,w,h){g.fillStyle='#b8ac9c';g.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?'#c8bcaa':'#5a6480';g.fillRect(x*128+2,y*128+2,124,124);g.fillStyle='#d9a441';g.beginPath();g.moveTo(x*128,y*128-11);g.lineTo(x*128+11,y*128);g.lineTo(x*128,y*128+11);g.lineTo(x*128-11,y*128);g.fill();}for(let i=0;i<18;i++){g.strokeStyle='rgba(255,250,235,.16)';g.lineWidth=1.5;g.beginPath();g.moveTo(N()*w,N()*h);g.quadraticCurveTo(N()*w,N()*h,N()*w,N()*h);g.stroke();}speck(g,w,h,400,.05);},
    studio(g,w,h){g.fillStyle='#a07850';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=-1;j<2;j++){const k=.92+.16*N(),y=j*170+(i%3)*57;g.fillStyle=`rgb(${198*k|0},${154*k|0},${106*k|0})`;g.fillRect(i*32+.7,y+1,30.6,168);for(let n=0;n<4;n++){g.fillStyle='rgba(110,70,36,.16)';g.fillRect(i*32+3+25*N(),y+3,1.2,164);}}},
    wren(g,w,h){g.fillStyle='#4a3626';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const k=.88+.24*N();g.fillStyle=`rgb(${134*k|0},${98*k|0},${66*k|0})`;g.fillRect(i*32+1,0,30,h);for(let n=0;n<4;n++){g.fillStyle='rgba(40,22,10,.25)';g.fillRect(i*32+3+25*N(),0,1.3,h);}}speck(g,w,h,600,.08);},
    kestrel(g,w,h){g.fillStyle='#343f58';g.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?'#4a5674':'#525f7e';g.fillRect(x*128+2,y*128+2,124,124);}speck(g,w,h,2600,.07);g.strokeStyle='rgba(224,124,52,.3)';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18);},
    comet(g,w,h){g.fillStyle='#3c687c';g.fillRect(0,0,w,h);for(let i=0;i<80;i++){const x=24+N()*208,y=24+N()*208,r=5+20*N();g.fillStyle=N()<.5?'rgba(8,30,46,.3)':'rgba(150,210,230,.16)';g.beginPath();g.ellipse(x,y,r,r*.6,N()*3,0,TAU);g.fill();}for(let i=0;i<10;i++){let x=N()*w,y=N()*h;g.strokeStyle='rgba(20,80,110,.4)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=50*N()-25;y+=50*N()-25;g.lineTo(x,y);}g.stroke();}speck(g,w,h,900,.1);},
    sea(g,w,h){g.fillStyle='#222c32';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle='#46565e';g.save();g.translate(x*32+16,y*32+16);g.rotate((x+y)%2?.78:-.78);g.fillRect(-10,-2.5,20,5);g.restore();}for(let i=0;i<7;i++){g.fillStyle='rgba(150,200,220,.16)';g.beginPath();g.ellipse(40+N()*176,40+N()*176,20+24*N(),10+12*N(),N()*3,0,TAU);g.fill();}g.strokeStyle='#e8c020';g.lineWidth=3;g.strokeRect(0,0,w,h);speck(g,w,h,600,.1);},
    deep(g,w,h){g.fillStyle='#3a2820';g.fillRect(0,0,w,h);g.fillStyle='#ff6a14';for(let y=0;y<16;y++)for(let x=0;x<8;x++){g.fillStyle=(x*7+y*3)%5?'#1a0c08':'#e85a14';g.fillRect(x*32+(y%2)*16+4,y*16+5,22,6);}g.fillStyle='#6a5044';g.fillRect(0,0,w,7);g.fillRect(0,0,7,h);speck(g,w,h,500,.12);},
    earth(g,w,h){g.fillStyle='#74767a';g.fillRect(0,0,w,h);for(const[x,y,a,b]of[[0,0,170,84],[172,0,84,170],[0,86,84,170],[86,86,84,84],[86,172,170,84]]){const v=136+18*N()|0;g.fillStyle=`rgb(${v},${v+1},${v+3})`;g.fillRect(x+2,y+2,a-3,b-3);}speck(g,w,h,900,.07);},
    beach(g,w,h){g.fillStyle='#e6cf9c';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=N()*w,y=N()*h,r=8+26*N();g.fillStyle=N()<.5?'rgba(190,150,96,.13)':'rgba(255,244,214,.2)';for(const d of[0,w,-w])for(const e of[0,h,-h]){g.beginPath();g.ellipse(x+d,y+e,r,r*.45,.3,0,TAU);g.fill();}}speck(g,w,h,2600,.09);for(let i=0;i<5;i++){g.fillStyle=['#fff8ea','#d8a48c','#c8b08a'][i%3];g.beginPath();g.ellipse(N()*w,N()*h,2.2,1.5,N()*3,0,TAU);g.fill();}},
    mars(g,w,h){g.fillStyle='#96482a';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=N()*w,y=N()*h,l=26+50*N();g.strokeStyle=N()<.5?'rgba(200,110,66,.28)':'rgba(84,34,18,.28)';g.lineWidth=3+4*N();for(const d of[0,w,-w]){g.beginPath();g.moveTo(x+d,y);g.quadraticCurveTo(x+d+l/2,y-8,x+d+l,y+3);g.stroke();}}speck(g,w,h,1400,.12);for(let i=0;i<12;i++){g.fillStyle='#6a2e1a';g.beginPath();g.ellipse(10+N()*236,10+N()*236,3+4*N(),2+3*N(),0,0,TAU);g.fill();}},
    jupiter(g,w,h){g.fillStyle='#2a1a12';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){for(let j=-1;j<2;j++){const y=j*160+(i%2)*80,k=.85+.3*N();g.fillStyle=`rgb(${104*k|0},${66*k|0},${40*k|0})`;g.fillRect(i*64+2,y+2,60,156);for(let n=0;n<5;n++){g.fillStyle='rgba(40,20,10,.28)';g.fillRect(i*64+6+50*N(),y+4,1.5,150);}}}g.fillStyle='#a87a3c';for(let i=0;i<4;i++)for(const y of[8,88,168,248])g.fillRect(i*64+28,y,5,5);},
    garden(g,w,h){g.fillStyle='#5a7a38';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=N()*w,y=N()*h;g.strokeStyle=['rgba(40,70,24,.5)','rgba(140,170,80,.4)','rgba(90,130,50,.5)'][i%3];g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+4*N()-2,y-5-5*N());g.stroke();}for(let i=0;i<10;i++){g.fillStyle=i%2?'#e8a0b0':'#f4ead8';g.fillRect(N()*w,N()*h,4,4);}},
    archive(g,w,h){g.fillStyle='#4c463c';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=.85+.3*N();g.fillStyle=`rgb(${112*v|0},${104*v|0},${88*v|0})`;g.fillRect(x*64+2,y*64+2,60,60);}speck(g,w,h,1200,.1);for(let i=0;i<6;i++){g.save();g.translate(N()*w,N()*h);g.rotate(N()*6);g.fillStyle='#d8ceb0';g.fillRect(-12,-8,24,16);g.fillStyle='#8a8068';g.fillRect(-9,-4,16,1.5);g.fillRect(-9,0,12,1.5);g.restore();}},
    mine(g,w,h){g.fillStyle='#3a2a20';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=20+N()*216,y=20+N()*216,r=3+12*N();g.fillStyle=N()<.5?'rgba(18,10,6,.35)':'rgba(150,108,76,.2)';g.beginPath();g.ellipse(x,y,r,r*.7,N()*3,0,TAU);g.fill();}speck(g,w,h,1600,.14);},
    uranus(g,w,h){g.fillStyle='#b4c6c8';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=(x+y)%2?198:214;g.fillStyle=`rgb(${v-12},${v+4},${v+4})`;g.fillRect(x*64+1,y*64+1,62,62);}g.fillStyle='#4a98a4';g.fillRect(0,0,w,5);g.fillRect(0,0,5,h);speck(g,w,h,300,.05);},
    umbriel(g,w,h){g.fillStyle='#2a2f38';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=24+N()*208,y=24+N()*208,r=4+18*N();g.fillStyle=N()<.5?'rgba(8,10,16,.3)':'rgba(130,150,170,.14)';g.beginPath();g.ellipse(x,y,r,r*.7,N()*3,0,TAU);g.fill();}for(let i=0;i<5;i++){const x=40+N()*176,y=40+N()*176,r=8+12*N();g.strokeStyle='rgba(150,190,205,.25)';g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.fillStyle='rgba(6,8,12,.4)';g.beginPath();g.arc(x+1,y+2,r-2,0,TAU);g.fill();}speck(g,w,h,1500,.12);},
    camp(g,w,h){g.fillStyle='#3c4048';g.fillRect(0,0,w,h);for(const[x,y]of[[0,0],[128,0],[0,128],[128,128]]){const v=.92+.16*N();g.fillStyle=`rgb(${74*v|0},${78*v|0},${87*v|0})`;g.fillRect(x+2,y+2,124,124);}g.strokeStyle='rgba(20,22,28,.35)';g.lineWidth=1.5;for(let i=0;i<14;i++){let x=N()*w,y=N()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+40*N()-20,y+40*N()-20);g.stroke();}speck(g,w,h,1400,.1);},
    neptune(g,w,h){g.fillStyle='#153a44';g.fillRect(0,0,w,h);g.fillStyle='#1d4c58';g.fillRect(4,4,w-8,h-8);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.save();g.translate(x*32+16,y*32+16);g.rotate((x+y)%2?.78:-.78);g.fillStyle='#2c6672';g.fillRect(-9,-2.5,18,5);g.restore();}for(let i=0;i<5;i++){g.fillStyle='rgba(130,230,235,.10)';g.beginPath();g.ellipse(50+N()*150,50+N()*150,24+20*N(),12+14*N(),N()*3,0,TAU);g.fill();}}};
  const[wa,fa]=VIEWS[id].art||[id,id];return viewStuff[id]=W[wa]?[tex(256,256,W[wa]),tex(256,256,F[fa])]:[wallT,deckT];
}
const viewNow=()=>{const f=site?{on:site.id}:(map&&map.data)||{},v=f.view||f.on;return VIEWS[v]?v:'saturn';};
function viewSky(id){
  const v=VIEWS[id];if(!v.sky)return skyMat;if(viewArt[id])return viewArt[id];
  // The middle of the picture is the horizon. Shapes far away stand on it, high enough to show over the walls.
  const map=canvasTex(1024,512,(g,w,h)=>{
    const m=h/2,gr=g.createLinearGradient(0,0,0,h);v.sky.forEach((c,i)=>gr.addColorStop([0,.24,.42,.5][i],c));gr.addColorStop(.53,v.below);gr.addColorStop(1,v.below);g.fillStyle=gr;g.fillRect(0,0,w,h);
    let q=7;const N=()=>{q=q*16807%2147483647;return q/2147483647;};
    // drawn twice where it crosses the edge, so that the picture joins up behind the crew
    const both=(x,r,fn)=>{fn(x);if(x+r>w)fn(x-w);if(x-r<0)fn(x+w);};
    const cloud=(n,y0,y1,c,L,H)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*N(),l=L*(.4+N()),t=H*(.4+N());g.fillStyle=c;both(N()*w,l,x=>{g.beginPath();g.ellipse(x,y,l,t,0,0,TAU);g.fill();});}};
    const ridge=(c,top,step,flat)=>{g.fillStyle=c;let x=0;const first=m-top*(.4+.6*N());g.beginPath();g.moveTo(0,m+8);g.lineTo(0,first);let y=first;while(x<w-step*1.5){const nx=x+step*(.5+N()),ny=m-top*(.25+.75*N());if(flat){g.lineTo(nx,y);g.lineTo(nx+step*.12,ny);}else g.lineTo(nx,ny);x=nx;y=ny;}g.lineTo(w,first);g.lineTo(w,m+8);g.fill();};
    const D={
      cave(){},
      // a comet's own tail, streaming away over the horizon, and the Earth, still small
      tail(){for(let i=0;i<90;i++){const y=60+190*N(),x=N()*w,l=160+260*N();const k=g.createLinearGradient(x,0,x+l,0);k.addColorStop(0,'rgba(190,245,255,0)');k.addColorStop(.3,`rgba(190,245,255,${.05+.12*N()})`);k.addColorStop(1,'rgba(190,245,255,0)');g.fillStyle=k;both(x,l,X=>{g.save();g.translate(X-x,0);g.fillRect(x,y,l,1+7*N());g.restore();});}
        const e=g.createRadialGradient(424,146,2,430,150,17);e.addColorStop(0,'#e8f8ff');e.addColorStop(.5,'#4a9ae8');e.addColorStop(1,'#123a7a');g.fillStyle=e;g.beginPath();g.arc(430,150,16,0,TAU);g.fill();ridge('#3a7890',44,30);ridge('#1c4a60',28,22);},
      waves(){cloud(80,20,230,'rgba(8,12,18,.3)',170,14);cloud(40,120,240,'rgba(130,160,170,.12)',190,6);
        const k=g.createLinearGradient(640,60,880,130);k.addColorStop(0,'rgba(220,250,255,.95)');k.addColorStop(1,'rgba(220,250,255,0)');g.fillStyle=k;g.beginPath();g.moveTo(640,56);g.lineTo(890,112);g.lineTo(880,142);g.lineTo(636,66);g.fill();g.fillStyle='#f4ffff';g.beginPath();g.arc(640,61,6,0,TAU);g.fill();
        for(let i=0;i<4;i++){g.fillStyle=['#2c4048','#22343c','#182830','#101e26'][i];g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8)g.lineTo(x,m-9+i*5+5*Math.sin(x*TAU/w*(9+i*4)+i)+3*Math.sin(x*TAU/w*(23+i*6)));g.lineTo(w,h);g.fill();}},
      // open sea to the horizon, summer clouds, a headland and a few sails
      coast(){cloud(26,214,246,'rgba(255,255,255,.2)',46,2.5);for(const[x,y,z]of[[90,212,1],[250,226,.6],[430,204,1.1],[560,230,.5],[760,214,.9],[930,224,.7]])for(let i=0;i<16;i++){const u=(N()+N()-1)*44*z,r=(5+8*N())*z*(1-Math.abs(u)/(70*z));g.fillStyle=i<6?'rgba(214,230,242,.5)':'rgba(255,255,255,.55)';const v=y-(i<6?0:4*z)-5*N()*z;both(x+u,40,X=>{g.beginPath();g.ellipse(X,v,r*1.5,r,0,0,TAU);g.fill();});}
        const s=g.createRadialGradient(640,70,4,640,70,90);s.addColorStop(0,'rgba(255,255,240,1)');s.addColorStop(.16,'rgba(255,250,220,.9)');s.addColorStop(1,'rgba(255,244,200,0)');g.fillStyle=s;g.fillRect(540,0,200,170);
        const k=g.createLinearGradient(0,m-3,0,m+40);k.addColorStop(0,'#1c6f96');k.addColorStop(1,'#2f9fb8');g.fillStyle=k;g.fillRect(0,m-3,w,h);g.fillStyle='#5a8a72';g.beginPath();g.moveTo(40,m);g.quadraticCurveTo(110,m-34,190,m-16);g.quadraticCurveTo(250,m-8,300,m);g.fill();g.fillStyle='#7aa884';g.beginPath();g.moveTo(230,m);g.quadraticCurveTo(290,m-12,350,m);g.fill();
        for(const[x,z]of[[480,9],[560,6],[815,11],[900,7]]){g.fillStyle='#fff';g.beginPath();g.moveTo(x,m-2);g.lineTo(x,m-2-z);g.lineTo(x+z*.6,m-2);g.fill();g.fillStyle=x%4?'#e8804a':'#f4d060';g.beginPath();g.moveTo(x-1,m-2);g.lineTo(x-1,m-2-z*.8);g.lineTo(x-z*.4,m-2);g.fill();}},
      crags(){ridge('#4a2212',34,38);ridge('#1c0c08',24,26);},
      mesas(){cloud(14,150,225,'rgba(255,200,150,.10)',150,5);ridge('#a8542c',36,60,true);ridge('#6a2c16',24,42,true);},
      towers(){cloud(26,90,215,'rgba(255,255,255,.16)',90,7);for(const[c,n,t]of[['#7c9cb4',90,46],['#4a6a84',70,32]])for(let i=0;i<n;i++){const x=i/n*w,b=5+9*N(),k=m-t*(.3+.7*N()*N()+.1);g.fillStyle=c;g.fillRect(x,k,b,m+8-k);if(c==='#4a6a84'){g.fillStyle='rgba(255,236,180,.55)';for(let j=0;j<5;j++)g.fillRect(x+1+(b-3)*N(),k+3+(m-k-5)*N(),1.5,1.5);}}},
      balloons(){cloud(60,60,250,'rgba(255,240,200,.13)',170,9);cloud(30,215,262,'rgba(255,246,220,.3)',120,9);for(let i=0;i<13;i++){const x=(i+.2+.6*N())*w/13,y=150+62*N(),r=6+11*N();g.strokeStyle='rgba(90,50,20,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x-r*.7,y+r*.6);g.lineTo(x-2,y+r*2.1);g.moveTo(x+r*.7,y+r*.6);g.lineTo(x+2,y+r*2.1);g.stroke();
        g.fillStyle=['#b8503a','#e8dcc0','#8a5a9a','#c89030'][i%4];g.beginPath();g.ellipse(x,y,r,r*1.12,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(x-r*.3,y-r*.35,r*.35,r*.5,.4,0,TAU);g.fill();g.fillStyle='#5a3418';g.fillRect(x-3,y+r*2.1,6,4);}},
      storm(){for(let i=0;i<46;i++){const y=70+i*4.2;g.fillStyle=`rgba(${i%3?255:90},${i%3?214:44},${i%3?160:24},${.05+.13*N()})`;g.fillRect(0,y,w,2+5*N());}cloud(50,110,250,'rgba(255,226,180,.12)',190,4);for(const px of[300,820])for(let i=10;i>0;i--){g.fillStyle=`rgba(${150+i*5},${58+i*8},${34+i*6},.55)`;g.beginPath();g.ellipse(px,196,i*8.5,i*2.9,0,0,TAU);g.fill();}},
      // a world that lies on its side: its rings stand up on end
      tilt(){cloud(30,60,240,'rgba(255,255,255,.16)',190,6);for(const x of[240,770]){g.save();g.translate(x,120);g.rotate(.14);for(const[r,a]of[[150,.5],[166,.3],[186,.42]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=3;g.beginPath();g.ellipse(0,0,r*.13,r,0,0,TAU);g.stroke();}g.restore();}for(let i=0;i<40;i++){const x=i/40*w+6*N(),b=6+8*N(),k=m-14-34*N();g.fillStyle=i%2?'#8ab8c0':'#a2ccd0';g.fillRect(x,k,b,m+8-k);if(i%5===0){g.fillRect(x+b/2-1,k-16,2,16);}}},
      darkmoon(){g.save();g.translate(640,150);g.rotate(.16);const R0=74,k=g.createRadialGradient(-26,-18,8,0,0,R0);k.addColorStop(0,'#d8fbfa');k.addColorStop(.55,'#7fd0d6');k.addColorStop(1,'#1c5260');for(const[r,a]of[[118,.6],[132,.35],[146,.5]]){g.strokeStyle=`rgba(190,240,245,${a})`;g.lineWidth=2;g.beginPath();g.ellipse(0,0,r*.16,r,0,0,TAU);g.stroke();}g.fillStyle=k;g.beginPath();g.arc(0,0,R0,0,TAU);g.fill();for(const[r,a]of[[118,.7],[132,.4],[146,.6]]){g.strokeStyle=`rgba(210,250,252,${a})`;g.lineWidth=2;g.beginPath();g.ellipse(0,0,r*.16,r,0,-Math.PI/2,Math.PI/2);g.stroke();}g.restore();ridge('#1c2530',40,46);ridge('#0c1119',26,28);},
      ice(){for(let i=0;i<150;i++){const x=N()*w,y=N()*N()*170;g.strokeStyle=`rgba(150,235,245,${.05+.16*N()})`;g.lineWidth=.6+1.6*N();g.beginPath();g.moveTo(x,y);g.lineTo(x+60*(N()-.5),y+34*N());g.lineTo(x+90*(N()-.5),y+60*N());g.stroke();}
        for(let i=0;i<36;i++){const x=N()*w,b=4+12*N();g.fillStyle='rgba(120,210,225,.13)';g.beginPath();g.moveTo(x-b,0);g.lineTo(x+b,0);g.lineTo(x+b*.2,120+110*N());g.fill();}ridge('#02141b',26,30);for(let i=0;i<30;i++){g.fillStyle=i%4?'rgba(120,255,240,.75)':'rgba(255,200,110,.85)';g.fillRect(N()*w,m-20*N(),2,2);}}};
    D[v.draw]();});
  return viewArt[id]=bas(0xffffff,{side:THREE.BackSide,fog:false,depthWrite:false,map});
}
function setView(id){
  viewSet=id;const v=VIEWS[id],col=(c,t)=>t?c.setRGB(...t):c.setHex(0xffffff);
  const air=skyNow(id),stars=VIEWS[air].stars; // what is outside can be another sky than the one of the rooms
  for(const[p,k]of[[worldSky,1],[arenaSky,1.25]]){p.sky.material=viewSky(air);p.stars.visible=stars>0;p.stars.material.opacity=stars;
    const pl=p.planet,sun=v.planet==='sun';pl.visible=air==='saturn'||sun;pl.material.map=sun?glowTex:planetTex;pl.material.blending=sun?THREE.AdditiveBlending:THREE.NormalBlending;pl.material.color.setHex(sun?0xffe0b0:0xffffff);pl.material.needsUpdate=true;pl.position.set(...(v.at||[150,170,-260]));pl.scale.setScalar(v.size||230);
    p.hemi.color.setHex(v.hemi[0]);p.hemi.groundColor.setHex(v.hemi[1]);p.hemi.intensity=v.hemi[2]*k;p.sun.color.setHex(v.sun[0]);p.sun.intensity=v.sun[1]*(k>1?1.5:1);}
  world.fog.color.setHex(v.fog);world.fog.near=v.near||6;world.fog.far=v.far||62;groundM.color.setHex(id==='wreck'?0x8494a8:id==='venus'||id==='garden'?0xb0a8a0:id==='earth'?0xd8d8d8:id==='uranus'?0xa2a4a6:0xffffff);wallM.color.setHex(id==='winter'?0x9ab09a:id==='wreck'?0x7f90a4:id==='venus'||id==='earth'?0xdcdcdc:id==='uranus'?0xb4b6b8:0xffffff);wallM.map=viewPlates(id)[0];roofM.color.setHex(v.roof||0x8a8a90);roofM.emissive.setHex(v.roof?0x140c06:0x15161c);
  for(const[m,k]of arenaGround){col(m.color,v.tint);m.color.multiplyScalar(k);}
}
/* "dark" on a floor: while its conditions hold ({} is always), its lamps are out and the crew sees by a lamp of their own. A few red ones are left.
   Enemies see only as far as ROAM.dim there. The floor is built again when it changes, which roamTick() looks for. */
let darkOn=false;
const isDark=()=>{const d=run&&!site&&map&&map.data&&map.data.dark;return!!d&&typeof d==='object'&&cond(d);};
function setDark(on){
  darkOn=on;torchL.color.setHex(on?viewSet==='wreck'?0xb4d4ff:0xffe0b0:0xc0e0ff);torchL.distance=on?26:18;if(!on)return;
  worldSky.hemi.intensity*=.2;worldSky.sun.intensity*=.05;world.fog.color.setHex(0x040507);world.fog.near=5;world.fog.far=34;
}
let floorG=null,map=null,lamps=[],markers=[],turners=[];
const kk=(x,z)=>z*map.W+x;
/* three.js works out in every frame where each object is. Nearly everything on a floor stays where it was put, so settle() works that out once, for an object and all that
   is in it. What moves by itself has userData.moves, and is left alone with everything in it. To move something else later on, set its matrixAutoUpdate to true first.
   unlessHidden(o): someone or something out of sight is not worked out at all, until it is back. */
const still=o=>{o.updateMatrix();o.matrixAutoUpdate=false;return o;};
function settle(o){if(o.userData.moves||o.userData.face||markers.includes(o))return;still(o);o.children.forEach(settle);}
function whenSeen(force){if(this.visible||force)THREE.Object3D.prototype.updateMatrixWorld.call(this,force);}
const unlessHidden=o=>{o.updateMatrixWorld=whenSeen;return o;};
// Furniture whose parts turn, float or flicker adds to turners.
function furnish(g,...what){const n=turners.length;placeSet(g,...what);if(turners.length>n)g.userData.moves=true;}
const inWay=k=>{const p=map.props.get(k);return!!p&&p.back==null;}; // an object that nobody can walk past: see PAST in data.js
// The tile, of k and the next one in direction d, whose shelves or the like stand between the two, or -1.
const between=(k,d)=>{const n=k+DX[d]+DZ[d]*map.W,at=(t,b)=>{const p=map.props.get(t);return!!p&&p.back===b;};return at(k,d)?k:at(n,(d+2)%4)?n:-1;};
const pos={x:1,z:1,dir:1,px:CELL,pz:CELL,yaw:-Math.PI/2};
const isOpen=(x,z)=>x>=0&&z>=0&&x<map.W&&z<map.H&&map.g[z][x]===0;
// The deck commander on a world is of the people who live there. Elsewhere it can be any captain.
const CAPTAIN_AT={mercury:'mercurian',venus:'venusian',earth:'terran',mars:'martian',jupiter:'jovian',saturn:'saturnian',uranus:'uranian',neptune:'neptunian'};
function siteCaptain(){
  const home=site&&(site.moonOf||site),all=Object.keys(FOES).filter(k=>FOES[k].captain),own=home&&CAPTAIN_AT[home.id];
  return all.find(k=>FOES[k].captain===own)||all[ri(0,all.length-1)];
}
function rollGroup(d,boss){
  if(boss){const o=[siteCaptain(),'enforcer','trooper'];if(d>2)o.push('marksman');if(d>3)o.push('loader');return o;}
  let b=3+d+ri(0,1);const opts=['drone','sentry','trooper','marksman'],out=[];if(d>=2)opts.push('shock','enforcer','loader','welder');if(d>=3)opts.push('breaker');
  while(b>0&&out.length<7){const o=opts[ri(0,opts.length-1)];if(FOES[o].cost<=b){out.push(o);b-=FOES[o].cost;}else{out.push('drone');b-=1;}}
  return out;
}
// Gear that turns up in crates and aboard captured ships.
const FINDS=['rifle','machinegun','shotgun','saber','sword','pistols','knives','knuckles','launcher','medkit','weave','harness','heavy'],pick1=l=>l[ri(0,l.length-1)];
function randomLoot(){const l=plainLoot(),gear=()=>pick1(FINDS);if(party.length){if(R()*100<best('loot'))(l.items=l.items||[]).push(gear());if(anyHas('crates')&&!(l.items&&l.items.length))l.items=[gear()];}return l;}
function plainLoot(){const r=R();if(r<.25)return{potions:ri(1,2)};if(r<.45)return{credits:ri(30,70)};if(r<.6)return{grenades:2};return{items:[pick1(FINDS)],potions:R()<.4?1:0};}
function genMap(d,label){
  const N=15,g=[],K=(x,z)=>z*N+x;for(let z=0;z<N;z++)g.push(new Array(N).fill(1));
  const st=[[1,1]];g[1][1]=0;
  while(st.length){const[x,z]=st[st.length-1],o=[];for(let i=0;i<4;i++){const nx=x+DX[i]*2,nz=z+DZ[i]*2;if(nx>0&&nz>0&&nx<N-1&&nz<N-1&&g[nz][nx]===1)o.push(i);}
    if(!o.length){st.pop();continue;}const i=o[ri(0,o.length-1)];g[z+DZ[i]][x+DX[i]]=0;g[z+DZ[i]*2][x+DX[i]*2]=0;st.push([x+DX[i]*2,z+DZ[i]*2]);}
  const dist=new Int16Array(N*N).fill(-1),par=new Int16Array(N*N).fill(-1),q=[[1,1]];dist[K(1,1)]=0;let far=K(1,1);
  for(let h=0;h<q.length;h++){const[x,z]=q[h];if(dist[K(x,z)]>dist[far])far=K(x,z);for(let i=0;i<4;i++){const nx=x+DX[i],nz=z+DZ[i];if(g[nz][nx]===0&&dist[K(nx,nz)]<0){dist[K(nx,nz)]=dist[K(x,z)]+1;par[K(nx,nz)]=K(x,z);q.push([nx,nz]);}}}
  const m={W:N,H:N,g,enc:new Map(),props:new Map(),seen:new Uint8Array(N*N),name:label||'Derelict deck '+(d-1),sx:1,sz:1,sdir:g[1][2]===0?1:2};
  const bossK=par[far],used=new Set([K(1,1),far,bossK]),dead=[],cells=[];
  m.props.set(far,{type:'lift'});m.enc.set(bossK,{group:rollGroup(d,true),boss:true,title:'Deck commander'});
  for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){if(g[z][x])continue;const k=K(x,z);if(used.has(k))continue;let n=0;for(let i=0;i<4;i++)if(g[z+DZ[i]][x+DX[i]]===0)n++;if(n===1)dead.push(k);else cells.push(k);}
  dead.sort(()=>R()-.5);
  if(dead.length){const k=dead.pop();m.props.set(k,{type:'med'});used.add(k);}
  for(let i=0;i<3&&dead.length;i++){const k=dead.pop();m.props.set(k,{type:'crate',loot:randomLoot()});used.add(k);}
  const picks=[];cells.sort(()=>R()-.5);
  for(const k of cells){if(picks.length>=5+Math.min(d,3))break;if(used.has(k)||dist[k]<4)continue;const x=k%N,z=k/N|0;
    if(picks.every(p=>Math.abs(p%N-x)+Math.abs((p/N|0)-z)>=4)){picks.push(k);m.enc.set(k,{group:rollGroup(d,false)});}}
  return m;
}
// A floor can look different aboard another ship: "ships": {"kestrel": {"grid": [...], "legend": {...}}} in its data. What is named there takes the place of the
// floor's own, letter by letter in the legend. It keeps its id, so the story's events work on all of them.
const shipFloors=new WeakMap();
function forShip(fl){const o=fl.ships&&fl.ships[myShip];if(!o||!Array.isArray(o.grid))return fl;let f=shipFloors.get(o);if(!f){f=Object.assign({},fl,o,{id:fl.id,legend:Object.assign({},fl.legend,o.legend)});shipFloors.set(o,f);}return f;}
// How high the ceiling is over a tile. "tall" on a floor lists the parts that are higher than the rest: {x, z, w, d, top}.
function topAt(x,z){const f=(map&&map.data)||{};let t=clamp(+f.height||3.5,3.5,10);for(const a of Array.isArray(f.tall)?f.tall:[])if(x>=a.x&&z>=a.z&&x<a.x+a.w&&z<a.z+a.d)t=Math.max(t,clamp(+a.top||0,3.5,10));return t;}
let placeK=-1; // the tile that placeSet() is furnishing, for things that reach up to the ceiling or across to the walls
function makeFloor(fl){
  fl=forShip(fl);
  const rows=fl.grid||['#'],H=rows.length,W=Math.max(1,...rows.map(r=>r.length)),g=[],K=(x,z)=>z*W+x,lg=fl.legend||{},ships={};
  const m={W,H,g,enc:new Map(),props:new Map(),marks:{},roof:new Uint8Array(W*H),open:new Uint8Array(W*H),seen:new Uint8Array(W*H),name:fl.name||fl.id,sx:1,sz:1,sdir:1,id:fl.id,data:fl};
  for(let z=0;z<H;z++){g.push([]);for(let x=0;x<W;x++){
    const c=rows[z][x]||'#',L='#.,~'.includes(c)?null:lg[c];let v=c==='#'||c==='~'?1:0;if(c==='~')m.open[K(x,z)]=1;
    if(L){(m.marks[c]=m.marks[c]||[]).push(K(x,z));
      if(L.kind==='start'){m.sx=x;m.sz=z;m.sdir=(L.dir|0)%4;}
      else if(L.kind==='prop'){
        if(L.look==='ship'){v=2;const p=ships[c]||(ships[c]={type:L.model?'parked':'ship',model:L.model,dir:L.dir,letter:c,name:L.name,use:String(L.use||'').slice(0,40),cells:[]});p.cells.push([x,z]);m.props.set(K(x,z),p);}
        else m.props.set(K(x,z),{type:PT_DATA.PROPS[L.look]?L.look:'crate',letter:c,loot:L.loot,who:L.who,name:L.name||(castOf(L.who)||{}).called,race:L.race,gender:L.gender,figure:L.figure,...PT_OUTFIT.colors(L),place:PT_DATA.PLACES[L.place]?L.place:'',dir:L.dir,doing:L.doing,art:L.art,sign:String(L.sign||'').slice(0,40),with:Array.isArray(L.with)?L.with.slice(0,3):[],anim:L.anim,raise:L.raise,use:String(L.use||'').slice(0,40),then:L.then,only:L.only});}
      else if(L.kind==='terminal'){v=1;m.props.set(K(x,z),{type:'wallterm',letter:c,name:L.name,action:L.action||'',rating:clamp(L.rating|0,0,100)});}
      else if(L.kind==='door')m.props.set(K(x,z),{type:'door',letter:c,name:L.name,locked:!!L.locked,stay:!!L.stay,flag:L.flag||'',rating:clamp(L.rating|0,0,100)});
      else if(L.kind==='foes'&&L.group&&L.group.length)m.enc.set(K(x,z),{group:L.group.filter(k=>FOES[k]),title:L.title,boss:!!L.boss,fists:!!L.fists,allies:L.allies,letter:c});}
    g[z].push(v);}}
  // Thin things leave most of their tile free, so the crew can walk there. back is the side they stand on, which nobody can walk through.
  for(const p of m.props.values())if(p.type==='scenery'&&p.place in PT_DATA.PAST)p.back=((p.dir|0)+2)%4;
  // A tilde has neither floor nor wall: an edge with a railing and the view. A comma is floor with a roof over it. A letter has one too if the floor beside it does, unless something tall stands there.
  const at=(x,z)=>(rows[z]||'')[x]||'#';
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){const c=at(x,z),L=lg[c],near=[at(x-1,z),at(x+1,z),at(x,z-1),at(x,z+1)];m.roof[K(x,z)]=c===','||L&&L.roof||L&&!'#.~'.includes(c)&&L.kind!=='terminal'&&!PT_DATA.TALL.includes(L.place)&&(near.includes(',')||WINDOWS.includes(L.place))&&!near.includes('.')?1:0;}
  return m;
}
/* Places: a stall, a table, a work area with cones and so on, so that the people on a floor have something to do there (PT_DATA.PLACES).
   In the legend: {"kind": "prop", "look": "person", "who": "vendor", "place": "stall", "dir": 2, "with": [{"who": "docker"}]}.
   dir is the way the place faces, 0 to 3 as for the start tile. with holds up to three others, who take the free spots. doing changes what someone does.
   "look": "scenery" with a place is the furniture alone. Everything stands inside one tile, 4 units wide, and +z is the front.
   A spot is [x, z, the way they face in degrees, what they do]. The first is for the person the crew talks to. */
const SPOTS={mat:[[0,0,0,'stand']],talk:[[-.75,0,80,'stand'],[.75,.1,-85,'stand'],[0,-.95,0,'stand'],[.1,1.05,180,'stand']],stall:[[0,-.75,0,'work'],[-1.15,1.45,165,'stand'],[1.2,1.5,195,'stand'],[-1.55,-.7,20,'stand']],shop:[[.35,-.55,0,'work'],[-1.2,1.4,150,'stand'],[1.3,1.45,200,'stand']],
  fastfood:[[-.2,-.35,0,'work'],[.75,1.75,180,'stand'],[-.75,1.85,165,'stand'],[1.4,-.75,-30,'work']],foodtable:[[-1.05,0,90,'sit'],[1.05,0,-90,'sit'],[0,-1.05,0,'sit'],[0,1.05,180,'sit']],
  cafe:[[-1.05,0,90,'sit'],[1.05,0,-90,'sit'],[0,-1.05,0,'sit'],[1.5,-1.35,-50,'stand']],window:[[0,-.7,0,'work']],spar:[[0,.85,180,'spar'],[0,-.85,0,'spar']],writing:[[0,-.72,0,'stand'],[1.25,-.4,-40,'stand']],desk:[[0,-.85,0,'work'],[1.2,1.3,200,'stand'],[-1.5,-.6,40,'stand']],bench:[[-.65,-.25,0,'sit'],[.55,-.25,0,'sit'],[1.6,.5,-60,'stand']],
  cones:[[-.35,-.1,20,'work'],[.95,-.55,-60,'stand'],[-1.2,-1.1,60,'carry']],queue:[[-1.3,0,90,'stand'],[-.2,.08,90,'stand'],[.85,-.05,90,'stand'],[1.5,-1.4,-120,'stand']],crates:[[.45,.75,15,'carry'],[-1.1,.9,60,'stand']],press:[[0,-.75,0,'work'],[1.25,-.55,-30,'stand']],plant:[[.9,.8,0,'stand']],flags:[[.6,.4,0,'stand']],exhibit:[[1.35,.9,-140,'stand'],[-1.3,.95,140,'stand']],
  racks:[[.35,-.55,0,'work'],[-1.2,1.4,150,'stand'],[1.3,1.45,200,'stand']],stands:[[-1.15,-.05,0,'sit',.05],[.2,-.85,0,'sit',.6],[1.2,-.05,0,'sit',.05],[-.75,-1.5,0,'sit',1.15]],rail:[[-.8,-.75,180,'stand'],[.7,-.8,165,'stand'],[1.6,-.2,-120,'stand']],
  towel:[[-.95,0,0,'stand'],[.95,0,0,'stand']],parasol:[[-.95,.1,0,'sit'],[.95,.1,0,'sit']],seat:[[0,-.3,0,'sit']],beachvolley:[[-1.5,2.4,180,'stand'],[1.6,5.2,180,'stand'],[1.5,-2.4,0,'stand'],[-1.6,-5.2,0,'stand']],surfboards:[[1.4,.9,-20,'stand'],[-1.3,1.1,30,'stand']],
  dance:[[0,.45,180,'dance'],[0,-.45,0,'follow'],[0,.45,180,'dance'],[0,-.45,0,'follow']],banquet:[[-1.3,0,90,'dine'],[1.3,0,-90,'dine'],[0,-1.3,0,'dine'],[0,1.3,180,'dine']],piano:[[0,1.15,180,'sit'],[1.5,-.9,-120,'stand']],fountain:[[1.6,.9,-120,'stand'],[-1.6,.9,120,'stand']],statue:[[1.4,1.2,-140,'stand'],[-1.4,1.2,140,'stand']],
  // aboard a ship
  helm:[[.95,.62,240,'sit'],[-.95,.62,120,'sit']],bow:[[.3,-.1,180,'stand'],[-1,.1,165,'stand']],longtable:[[-.9,-1.12,0,'dine'],[.9,-1.12,0,'dine'],[-.9,1.12,180,'dine'],[.9,1.12,180,'dine']],glass:[[-.75,-1.02,0,'sit'],[.75,-1.02,0,'sit']],chair:[[0,0,0,'sit']],bars:[[0,-1,0,'sit']],bunks:[[1,.28,0,'sleep',.84],[-1,.28,0,'sleep',.84]],stove:[[.1,.05,180,'work'],[-1.3,.1,160,'stand']],
  globe:[[0,1.85,180,'work'],[-1.85,0,90,'stand']],shelves:[[.5,-.45,15,'read'],[-1,-.4,40,'read']],drive:[[.1,1.9,180,'work'],[1.5,1.75,205,'work']],fuel:[[.8,1.7,205,'work']],station:[[0,.3,180,'work'],[1.3,.3,190,'stand']],pods:[[.4,.05,180,'work']]};
// Someone in a story with "anim" does one of its animations, or a list of them in turn, instead of what the place asks for. The step anim changes it for everyone with a
// letter, and run.anims remembers that: {"floor:letter": {id, at}}, at being the moment it began, so that they all move together. Returns false if there is nothing to do.
const animOf=(p,who)=>{const o=run&&run.anims&&map&&run.anims[(map.id||'')+':'+p.letter];return o&&o.id?o:who.anim?{id:who.anim}:null;};
function doAnim(b,p,who,n){const o=animOf(p,who);return!!(o&&b.move&&b.move(o.id,{at:o.at==null?time+n*2.7:Math.max(0,time-o.at),fade:o.at==null?0:.8}));}
const facing=d=>Math.atan2(DX[(d|0)&3],DZ[(d|0)&3]);
const PM={};const pm=(c,o)=>{const k=c+(o||'');return PM[k]||(PM[k]=o==='bas'?bas(c):lam(c));};
// a small sign with the name of the place
function signMesh(text,w,bg,fg){const t=canvasTex(512,96,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;let s=60;do{g.font='700 '+s+'px "Chakra Petch",sans-serif';s-=4;}while(s>18&&g.measureText(text).width>W-40);g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2+4);});return new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),bas(0xffffff,{map:t}));}
/* The arcade machines. Their models come without pictures: the parts are called side, sign, screen, edge and cabinet, and dressArcade() gives each its look from
   the design in "art". Every machine with the same design shares its pictures, which leave the memory with the last arcade (freeProps). */
const ARCADE_LOOK={},arcadeLook=id=>{
  if(ARCADE_LOOK[id])return ARCADE_LOOK[id];const pic=f=>{const im=new Image(),t=new THREE.Texture(im);t.flipY=false;t.anisotropy=4;im.onload=()=>{t.needsUpdate=true;};im.src='packs/arcade/'+id+'-'+f+'.webp';return t;};
  const made={},late=(k,make)=>Object.defineProperty(made,k,{enumerable:true,configurable:true,get(){const m=make();Object.defineProperty(made,k,{value:m,enumerable:true});return m;}});
  // a part is made when a machine asks for it, so a room without tables never fetches the pictures for tables
  for(const f of['upright','table'])late(f,()=>{const map=pic(f);return lam(0xffffff,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.38});});
  for(const f of['sign','screen'])late(f,()=>bas(0xffffff,{map:pic(f)}));late('edge',()=>{const c=new THREE.Color(PT_DATA.ARCADE[id].edge);return lam(c.getHex(),{emissive:c.getHex(),emissiveIntensity:.3});});
  return ARCADE_LOOK[id]=made;
},arcadeBody=lam(0xffffff,{vertexColors:true,emissive:0x0c0c12});
function dressArcade(h,id,kind){const look=arcadeLook(id);h.traverse(o=>{if(!o.isMesh)return;const n=o.name;o.material=n==='side'?look[kind==='arcadetable'?'table':'upright']:look[n]||arcadeBody;});}
function freeArcade(){for(const id in ARCADE_LOOK){const l=ARCADE_LOOK[id];for(const k in l){const d=Object.getOwnPropertyDescriptor(l,k);if(!d.value)continue;if(d.value.map)d.value.map.dispose();d.value.dispose();}delete ARCADE_LOOK[id];}}
// The designs of the machines on one tile, and where each machine stands. Without "art" there is one machine.
const ARCADE_GAP={arcade:1.24,arcadeduo:1.8,arcaderacer:1.28,arcadetable:0},ARCADE_USUAL={arcade:'comet-run',arcadeduo:'titan-fists',arcaderacer:'saturn-rally',arcadetable:'crystal-vault'};
const arcadeArts=(place,art)=>{const l=[].concat(art||[]).filter(a=>Object.prototype.hasOwnProperty.call(PT_DATA.ARCADE,a)).slice(0,PT_DATA.ARCADES[place]);return l.length?l:[ARCADE_USUAL[place]];};
const arcadeX=(place,n)=>Array.from({length:n},(_,i)=>(i-(n-1)/2)*ARCADE_GAP[place]);
// Where people are: one at each machine, and the others behind them, looking on.
function arcadeSpots(place,art){
  if(place==='arcadetable')return[[0,1.32,180,'sit'],[0,-1.32,0,'sit'],[1.25,.3,-100,'stand'],[-1.25,-.3,80,'stand']];
  const X=arcadeX(place,arcadeArts(place,art).length),z=place==='arcaderacer'?.05:-.12,at=place==='arcadeduo'?X.flatMap(x=>[x-.36,x+.36]):X;return[...at.map(x=>[x,z,180,'work']),[at[0]+.55,1.15,190,'stand'],[at[0]-.6,1.3,165,'stand'],[at[0]+1.3,1.35,200,'stand']];
}
// the lit boards over a fast food counter
let menuTex=null;
const menuBoards=()=>menuTex||(menuTex=canvasTex(1024,224,(g,W,H)=>{
  g.fillStyle='#14161e';g.fillRect(0,0,W,H);const disc=(x,y,r,c,a=0,b=Math.PI*2)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,a,b);g.fill();},box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const food=[(x,y)=>{disc(x,y,40,'#d98a35',Math.PI);box(x-42,y+2,84,9,'#5fae4a');box(x-40,y+11,80,14,'#6a3a22');box(x-42,y+25,84,7,'#ffc83a');box(x-38,y+32,76,14,'#d98a35');},(x,y)=>{for(let i=0;i<7;i++)box(x-32+i*9,y-36+(i*5%4)*5,7,50,'#ffcf4a');g.fillStyle='#e0382c';g.beginPath();g.moveTo(x-38,y-6);g.lineTo(x+38,y-6);g.lineTo(x+28,y+46);g.lineTo(x-28,y+46);g.fill();},
    (x,y)=>{for(let i=0;i<4;i++)disc(x-24+i*16,y-4,13,'#ffe0a0');disc(x,y,42,'#f4f0e6',0,Math.PI);box(x-20,y+38,40,8,'#d8d0c0');},(x,y)=>{box(x+4,y-52,5,26,'#ffffff');box(x-30,y-28,60,8,'#f4f0e6');g.fillStyle='#e0382c';g.beginPath();g.moveTo(x-26,y-20);g.lineTo(x+26,y-20);g.lineTo(x+19,y+46);g.lineTo(x-19,y+46);g.fill();}];
  ['BURGER','FRIES','NOODLES','DRINK'].forEach((t,i)=>{const x=i*256;box(x+8,8,240,H-16,i%2?'#fff4dc':'#ffd34a');food[i](x+70,104);g.fillStyle='#8a1c14';g.textAlign='left';g.textBaseline='middle';g.font='700 30px "Chakra Petch",sans-serif';g.fillText(t,x+22,H-34);g.font='700 74px "Chakra Petch",sans-serif';g.fillText(['8','3','7','2'][i],x+168,96);});}));
function placeSet(g,place,name,art){
  const b=(c,x,y,z,w,h,d,k)=>add(g,G.box,pm(c,k),x,y,z,w,h,d),y=(c,x,yy,z,r,h,k)=>add(g,G.cyl,pm(c,k),x,yy,z,r,h,r);
  const sign=(x,yy,z,w,bg,fg)=>{if(!name)return;const s=signMesh(name,w,bg,fg);s.position.set(x,yy,z);g.add(s);};
  if(THINGS[place])return thing(g,place,name,art,b,y);
  // a chair that can stand anywhere, turned a degrees. draw is its stand-in, and fourLegs what that stands on
  const chairOf=(model,draw)=>(x,z,a)=>{const h=modelOr(g,model,draw);h.position.set(x,0,z);h.rotation.y=a*Math.PI/180;},fourLegs=(c,col,x,z,t)=>{for(const[i,j]of[[-x,-z],[x,-z],[-x,z],[x,z]])add(c,G.box,pm(col),i,.3,j,t,.6,t);};
  const chair=chairOf('cafechair',c=>{add(c,G.box,pm(0x394760),0,.62,0,.62,.08,.6);add(c,G.box,pm(0x394760),0,1.05,-.28,.62,.75,.07);fourLegs(c,0x8a94a8,.25,.24,.06);});
  const throb=(s,mid,by,speed,at=0)=>turners.push(()=>{s.material.opacity=mid+by*Math.sin(time*speed+at);});
  // simple(draw) is the stand-in for a model: b and y put their shapes in its group instead for as long as draw runs
  const simple=draw=>h=>{const was=g;g=h;draw();g=was;};
  const galaChair=chairOf('galachair',c=>{add(c,G.box,pm(0xa01f3e),0,.62,0,.56,.08,.54);add(c,G.box,pm(0xd9a441),0,1.05,-.27,.56,.74,.06);add(c,G.box,pm(0xa01f3e),0,1.06,-.235,.42,.54,.03);fourLegs(c,0xd9a441,.23,.22,.05);});
  const cone=(x,z)=>{add(g,G.box,pm(0x20242e),x,.04,z,.5,.08,.5);add(g,G.cone,pm(0xff6a1a),x,.45,z,.2,.78,.2);y(0xf4f4f4,x,.48,z,.135,.13);};
  const crate=(x,yy,z,s,a,c)=>{const h=modelOr(g,'crate',h=>{add(h,G.box,pm(c),0,s/2,0,s,s,s);add(h,G.box,pm(0x20283a),0,s/2,0,s*1.02,s*.1,s*1.02);},s*.8,s*.91,s*.9);h.position.set(x,yy,z);h.rotation.y=a;};
  if(PT_DATA.ARCADES[place]){
    const l=arcadeArts(place,art),X=arcadeX(place,l.length),tb=place==='arcadetable';l.forEach((id,i)=>{const h=modelOr(g,place,simple(()=>{if(tb)b(0x17181d,0,.48,0,.9,.96,1.2);else b(0x17181d,0,1.1,-1.2,place==='arcadeduo'?1.12:.86,2.2,1);}));h.position.x=X[i];h.userData.art=id;if(PROP_MODEL[place])dressArcade(h,id,place);});
    if(tb){chair(0,1.35,180);chair(0,-1.35,0);}const s=glow(new THREE.Color(PT_DATA.ARCADE[l[0]].edge).getHex(),tb?2:3.2,.3);s.position.set(0,tb?1.3:1.75,tb?0:-.5);g.add(s);}
  else if(place==='stall'&&(art==='blue'||art==='cart')){ // the clean white one, with small blue glasses on it. art cart: the same with wheels, for children
    b(0xe8eef2,0,.46,.45,3.1,.92,.75);b(0x2f6ac8,0,.46,.84,2.9,.1,.02);b(0xffffff,0,.96,.45,3.3,.09,.95);for(const x of[-1.55,1.55])for(const z of[-1.3,.85])b(0xd8e2e8,x,1.6,z,.08,3.2,.08);
    for(let i=0;i<8;i++){const o=b(i%2?0xf4f8fa:0x3a7ad8,-1.4+i*.4,3.1,-.1,.4,.06,2.7);o.rotation.x=.16;b(i%2?0xf4f8fa:0x3a7ad8,-1.4+i*.4,2.74,1.23,.4,.3,.05);}
    for(let r=0;r<2;r++)for(let i=0;i<9;i++){y(0x2f8fd8,-1.3+i*.325,1.12+r*.16,.62-r*.3,.07,.2+r*.1);y(0xd8c8a0,-1.3+i*.325,1.25+r*.21,.62-r*.3,.035,.06);}if(art!=='cart')sign(0,.62,.95,1.9,'#f4f8fa','#1a4a9a');const s=glow(0x8fc8ff,3.4,.5);s.position.set(0,2.5,.2);g.add(s);b(0xe8f6ff,0,2.72,.1,1.2,.06,.12,'bas');
    if(art==='cart'){for(const x of[-1.2,1.2]){const w=y(0x2f6ac8,x,.3,.95,.42,.1);w.rotation.x=Math.PI/2;}g.scale.setScalar(.62);}}
  else if(place==='stall'){modelOr(g,'stall',simple(()=>{b(0x6a4a34,0,.46,.45,3.1,.92,.75);b(0xc9a06a,0,.96,.45,3.3,.09,.95);for(const x of[-1.55,1.55])for(const z of[-1.3,.85])b(0x8a94a8,x,1.6,z,.08,3.2,.08);
    for(let i=0;i<8;i++){const o=b(i%2?0xf0e6d0:0xc8452e,-1.4+i*.4,3.1,-.1,.4,.06,2.7);o.rotation.x=.16;b(i%2?0xf0e6d0:0xc8452e,-1.4+i*.4,2.74,1.23,.4,.3,.05);}}));
    sign(0,.55,.95,1.9,'#1a1420','#ffd070');y(0xb8c0cc,-1.0,1.25,.42,.3,.5);y(0xb8c0cc,-.35,1.19,.42,.26,.38);for(let i=0;i<4;i++)y(0xe8e0d0,.35+i*.32,1.07,.55,.12,.14);const s=glow(0xffb45a,3.4,.55);s.position.set(0,2.5,.2);g.add(s);b(0xffd9a0,0,2.72,.1,1.2,.06,.12,'bas');}
  else if(place==='shop'){b(0x2b3650,0,1.75,-1.55,3.6,3.5,.3);const col=[0xc8452e,0x4fa0ff,0xffc04a,0x5fc08a,0xb07aff,0xf0e6d0];for(let r=0;r<3;r++){b(0x8a94a8,0,.75+r*.72,-1.25,3.4,.06,.42);for(let i=0;i<8;i++)b(col[(i*5+r*2)%6],-1.45+i*.41,.75+r*.72+.05+(.14+((i*7+r)%3)*.05),-1.25,.24,.28+((i*7+r)%3)*.1,.24);}
    b(0x394760,.35,.5,.35,2.5,1,.7);b(0xc8d0e0,.35,1.04,.35,2.65,.08,.85);sign(0,3.2,-1.38,3.2,'#0c1830','#7fe4ff');b(0xffc04a,-.5,1.2,.4,.3,.24,.3);b(0x5fc08a,.0,1.17,.42,.22,.18,.22);for(let i=0;i<3;i++){y(0x8a94a8,1.2+i*.14,1.35,.3+i*.05,.012,.55);b([0xc8452e,0x4fa0ff,0xffc04a][i],1.31+i*.14,1.55,.3+i*.05,.22,.14,.01);}
    // somebody who is too short for the counter stands on a box, and does the accounts
    if(art==='accounts'){b(0x8a623c,.35,.15,-.55,.8,.3,.62);b(0x6a4a2c,.35,.15,-.235,.82,.06,.02);b(0x8c3a2a,.42,1.1,.3,.66,.03,.44);for(const s of[-1,1]){const q=b(0xf4efe0,.42+s*.155,1.13,.3,.3,.03,.4);q.rotation.z=s*.07;for(let i=0;i<4;i++)b(0x3a4656,.42+s*.155,1.155,.16+i*.085,.2,.006,.016);}b(0xd89a30,.85,1.1,.34,.03,.03,.3).rotation.y=.5;}
    const s=glow(0x7fd4ff,3.4,.4);s.position.set(0,2.5,-.9);g.add(s);}
  else if(place==='cafe'){modelOr(g,'cafetable',simple(()=>{y(0x8a94a8,0,.48,0,.07,.95);y(0x20283a,0,.04,0,.42,.07);y(0xd8dde8,0,.98,0,.78,.07);for(const[x,z]of[[-.38,.12],[.36,-.1],[.02,-.4]]){y(0xf4f4f4,x,1.08,z,.075,.14);}}));chair(-1.05,0,90);chair(1.05,0,-90);chair(0,-1.05,0);}
  else if(place==='fastfood'){ // side by side these make one long counter too
    b(0x39414f,0,1.75,-1.88,4,3.5,.18);b(0xaeb6c2,0,.5,-1.5,4,1,.6);b(0xc4ccd6,0,1.03,-1.5,4,.06,.64);b(0x20242e,-1.2,1.5,-1.55,1.1,.88,.45);for(let i=0;i<4;i++){b([0xe0382c,0xffb03a,0x5fc08a,0x4fa0ff][i],-1.59+i*.26,1.7,-1.31,.2,.26,.03,'bas');y(0x8a94a8,-1.59+i*.26,1.42,-1.28,.02,.12);}
    b(0x8a94a8,.9,1.45,-1.55,1.7,.78,.5);b(0x20242e,.9,1.42,-1.28,1.5,.46,.04);b(0xffa040,.9,1.62,-1.27,1.4,.05,.03,'bas');for(let i=0;i<4;i++)b(i%2?0xf0ece0:0xe0382c,.36+i*.36,1.31,-1.24,.24,.18,.12);
    b(0xc8352e,0,.5,.7,4,1,.7);b(0xf4f0e6,0,.72,1.06,4,.12,.02);b(0xc4ccd6,0,1.04,.7,4,.08,.9);for(const z of[1.24,1.36,1.48])b(0xaeb6c2,0,.86,z,4,.03,.04);for(const x of[-1.8,0,1.8])b(0x8a94a8,x,.82,1.28,.05,.05,.46);
    for(let i=0;i<6;i++)b(i%2?0xa8442e:0xb85238,-1.35,1.1+i*.035,.72,.8,.025,.56);b(0x20242e,.55,1.33,.66,.52,.42,.08);b(0x7fe4ff,.55,1.34,.615,.44,.32,.02,'bas');b(0x20242e,.55,1.1,.72,.3,.06,.3);b(0xffe9b0,.55,1.34,.705,.42,.3,.02,'bas');for(let i=0;i<3;i++)y(0xf4f0e6,1.35+i*.2,1.22,.62,.08,.28);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(3.94,.86),bas(0xffffff,{map:menuBoards()}));m.position.set(0,2.6,.09);g.add(m);b(0x14161e,0,2.6,0,4,.92,.16);b(0xd8281f,0,3.27,0,4,.42,.2);sign(0,3.27,.11,2.2,'#d8281f','#ffffff');for(const x of[-1.7,1.7])b(0x39414f,x,3.49,0,.06,.05,.06);
    const s=glow(0xffe6b0,4.2,.32);s.position.set(0,2.2,.6);g.add(s);}
  else if(place==='foodtable'){
    y(0x8a94a8,0,.48,0,.06,.95);b(0x39414f,0,.04,0,.8,.06,.8);b(0xc8352e,0,.96,0,1.44,.05,1.24);b(0xf0ece2,0,1.0,0,1.4,.04,1.2);
    const cup=(x,z,c)=>{y(c,x,1.17,z,.075,.24);y(0xffffff,x,1.3,z,.082,.03);b(0xf4f4f4,x+.02,1.4,z,.018,.2,.018);},tray=(x,z,c)=>b(c,x,1.035,z,.56,.03,.42);
    tray(-.36,.05,0xa8442e);b(0xf4d9a0,-.46,1.11,.08,.22,.13,.22);b(0xe0382c,-.24,1.12,.14,.12,.16,.08);b(0xffcf4a,-.24,1.22,.14,.1,.08,.05);cup(-.22,-.08,0xe0382c);tray(.36,-.12,0x39414f);y(0xf4f0e6,.42,1.1,-.12,.14,.11);cup(.22,-.02,0x4fa0ff);b(0xffffff,.02,1.03,.38,.2,.01,.16);b(0x20242e,0,1.1,-.42,.12,.16,.08);
    const top=placeK>=0&&map?topAt(placeK%map.W,placeK/map.W|0):3.5;y(0x20242e,0,(top+2.5)/2,0,.015,top-2.5);y(0xc8352e,0,2.42,0,.34,.22);y(0xfff2d0,0,2.3,0,.3,.03,'bas');const s=glow(0xffe2b0,3.6,.3);s.position.set(0,1.75,0);g.add(s);
    chair(-1.05,0,90);chair(1.05,0,-90);chair(0,-1.05,0);chair(0,1.05,180);}
  else if(place==='bins'){for(const[x,c,t]of[[-.62,0x39414f,'WASTE'],[.62,0x2c6a58,'TRAYS']]){b(c,x,.7,-1.35,1.1,1.4,.85);b(0x0c0e14,x,1.08,-.915,.72,.24,.02);const s=signMesh(t,.8,'#f4f0e6','#20242e');s.position.set(x,.72,-.91);g.add(s);}b(0xaeb6c2,0,1.43,-1.35,2.4,.06,.92);for(let i=0;i<9;i++)b(i%2?0xa8442e:0xb85238,.62,1.48+i*.035,-1.35,.8,.025,.56);y(0xe0382c,-.5,1.58,-1.3,.075,.24);y(0xffffff,-.5,1.71,-1.3,.082,.03);}
  else if(place==='divider'){b(0x39414f,0,.45,0,4,.9,.16);b(0xc8352e,0,.74,0,4.0,.1,.18);b(0xaeb6c2,0,.93,0,4,.06,.24);add(g,G.box,lam(0xbfe0ff,{transparent:true,opacity:.18,depthWrite:false}),0,1.22,0,3.9,.52,.04);for(const x of[-1.95,1.95])b(0xaeb6c2,x,1.2,0,.06,.56,.08);}
  else if(place==='window'){ // side by side these make one long counter
    b(0x6a4a30,0,.55,.55,4,1.1,.7);b(0x8a6440,0,.55,.91,3.7,.8,.03);b(0xd8cfb8,0,1.13,.55,4,.08,.95);b(0x6a4a30,0,2.95,.55,4,.62,.5);b(0xc8a050,0,2.62,.55,4,.05,.54);for(const x of[-1.95,1.95])b(0x7a5638,x,1.9,.55,.1,1.5,.42);
    for(const[x,w]of[[-1.3,1.2],[1.3,1.2]])add(g,G.box,lam(0xbfe0ff,{transparent:true,opacity:.16,depthWrite:false}),x,1.9,.55,w,1.46,.04);b(0xc8a050,-.7,1.9,.55,.04,1.46,.06);b(0xc8a050,.7,1.9,.55,.04,1.46,.06);
    b(0xf0ece0,1.2,1.21,.45,.5,.08,.6);b(0x2c5e4a,-1.2,1.24,.5,.34,.14,.24);y(0xc8a050,-.5,1.22,.75,.07,.08);sign(0,2.95,.81,3,'#20362c','#f4e6b8');b(0xfff2cc,0,2.58,.35,3.2,.04,.2,'bas');}
  else if(place==='desk'){b(0x394760,0,.55,.1,2.6,1.1,.85);b(0x747c8c,0,1.13,.1,2.8,.07,1.0);b(0x10182a,-.75,1.5,.1,.75,.5,.06);b(0x4fe0ff,-.75,1.5,.065,.66,.4,.02,'bas');for(let i=0;i<3;i++)b(0xf0ece0,.55+i*.03,1.2+i*.05,.1+i*.02,.46,.045,.6);sign(0,.62,.535,2.0,'#0c1830','#c8f0ff');}
  else if(place==='bench'){b(0x8a94a8,0,.62,-.25,2.6,.09,.62);b(0x8a94a8,0,1.1,-.56,2.6,.5,.07);for(const x of[-1.1,1.1])b(0x20283a,x,.3,-.25,.1,.6,.55);b(0xa04a3a,1.55,.42,.35,.55,.84,.32);b(0x20242e,1.55,.95,.35,.2,.18,.06);b(0x3a6a9a,-1.6,.3,.3,.75,.6,.4);}
  else if(place==='cones'){for(const[x,z]of[[-1.55,1.35],[1.55,1.35],[-1.6,-1.45],[1.6,-1.45],[0,1.6]])cone(x,z);for(const z of[1.35]){b(0xffc020,-.78,.86,z+.12,1.55,.09,.02);b(0xffc020,.78,.86,z+.12,1.55,.09,.02);}
    const l=new THREE.Group();for(const x of[-.28,.28])add(l,G.box,pm(0xc9a06a),x,1.25,0,.07,2.5,.07);for(let i=0;i<6;i++)add(l,G.box,pm(0xc9a06a),0,.3+i*.4,0,.56,.05,.06);l.position.set(.15,0,-1.0);l.rotation.x=-.2;g.add(l);b(0xc8452e,.85,.22,.45,.75,.4,.4);b(0x8a94a8,.85,.47,.45,.3,.06,.06);}
  else if(place==='queue'){for(const x of[-1.7,0,1.7])for(const z of[-.75,.75]){y(0xd9a441,x,.55,z,.045,1.1);y(0xd9a441,x,.03,z,.22,.06);add(g,G.ball,pm(0xd9a441),x,1.14,z,.08);}for(const z of[-.75,.75])for(const s of[-1,1])for(let i=0;i<6;i++){const u=(i+.5)/6,o=b(0xa01f2e,s*1.7*u,.98-Math.sin(u*Math.PI)*.22,z,.31,.07,.07);o.rotation.z=s*(Math.cos(u*Math.PI)*-.38);}}
  else if(place==='crates'){crate(-1.1,0,-1.0,1.05,.08,0x6a7a94);crate(.05,0,-1.15,.95,-.12,0x7a6a54);crate(1.2,0,-1.0,1.1,.2,0x6a7a94);crate(-.55,1.05,-1.05,.85,.3,0x7a6a54);crate(1.2,1.1,-1.0,.7,-.2,0x54705e);crate(-1.4,0,.3,.7,.5,0x54705e);}
  else if(place==='press'){for(let i=0;i<3;i++){const a=i/3*TAU,o=add(g,G.box,pm(0x20242e),Math.sin(a)*.28,.72,.1+Math.cos(a)*.28,.05,1.5,.05);o.rotation.set(-Math.cos(a)*.37,0,Math.sin(a)*.37);}b(0x20242e,0,1.6,.1,.34,.32,.55);y(0x3a4560,0,1.6,.5,.1,.1);add(g,G.box,pm(0x7fd4ff,'bas'),0,1.6,.44,.16,.16,.02);b(0xff3a2a,.12,1.79,.3,.05,.05,.05,'bas');b(0x20242e,1.3,.25,.4,.7,.5,.4);}
  else if(place==='plant'){for(const[x,z,k]of[[-.8,-.3,1],[.75,-.5,1.25]]){const h=modelOr(g,'plant',simple(()=>{b(0xd8dde8,0,.35,0,.8,.7,.8);for(let i=0;i<7;i++){const a=i*.9+k,o=add(g,G.cone,pm(i%2?0x3f9a5a:0x2f7a4a),Math.sin(a)*.2,1.2,Math.cos(a)*.2,.13,1.25,.13);o.rotation.set(Math.cos(a)*.42,0,-Math.sin(a)*.42);}}));h.scale.setScalar(k);h.position.set(x,0,z);h.rotation.y=g.id+x*3;}}
  else if(place==='flags'){for(const[x,c]of[[-1.2,0x2f6ad0],[0,0xd9a441],[1.2,0xa01f2e]]){y(0x8a94a8,x,1.9,-1.2,.045,3.8);y(0x20283a,x,.05,-1.2,.3,.1);add(g,G.ball,pm(0xd9a441),x,3.85,-1.2,.1);b(c,x+.42,2.75,-1.2,.78,1.9,.03);const e=add(g,G.cyl,pm(0xf4f0e0),x+.42,3.0,-1.18,.22,.02,.22);e.rotation.x=Math.PI/2;b(0xf4f0e0,x+.42,2.2,-1.18,.5,.06,.02);}}
  else if(place==='shelves'){for(let i=0;i<2;i++){b(0x4a3626,-.95+i*1.9,1.65,-1.62,1.9,3.3,.34);b(0x2a1e16,-.95+i*1.9,1.65,-1.44,1.72,3.1,.02);}const col=[0x8c3a2a,0x3a5a86,0x4a7a52,0xb08a44,0x6a4a7a,0xc8b898];for(let r=0;r<5;r++){b(0x6a4e36,0,.2+r*.62,-1.32,3.7,.05,.3);for(let i=0;i<20;i++)if((i*7+r*3)%11)b(col[(i*5+r*7)%6],-1.75+i*.184,.2+r*.62+.03+(.17+((i*3+r)%4)*.03),-1.32,.14,.34+((i*3+r)%4)*.06,.22);}}
  else if(place==='racks'){b(0x20283a,0,1.75,-1.6,3.7,3.5,.28);b(0x39445e,0,1.75,-1.45,3.5,3.2,.04);for(let r=0;r<3;r++){const yy=1.15+r*.55;b(0x10141e,0,yy,-1.38,2.3,.13,.09);b(0x10141e,.75,yy-.13,-1.38,.15,.26,.09);b(0x5a6580,-.15,yy+.1,-1.38,.6,.08,.08);b([0x4fe0ff,0xff7a3a,0x7dff9a][r],-.7,yy,-1.33,.6,.035,.02,'bas');}
    for(const x of[-1.5,1.5]){b(0x7a869e,x,1.55,-1.32,.6,.78,.2);b(0x4a5670,x,1.62,-1.2,.42,.36,.1);for(const k of[-1,1])b(0x7a869e,x+k*.4,1.85,-1.32,.26,.24,.26);b(0xffb03a,x,1.42,-1.2,.3,.04,.04,'bas');}
    b(0x2b3346,.1,.5,.35,3,1,.7);b(0x8a94a8,.1,1.04,.35,3.15,.08,.85);b(0x10141e,-.7,1.14,.35,.8,.09,.14);b(0x10141e,-.98,1.12,.44,.12,.06,.24);b(0xc8452e,.9,1.2,.35,.24,.22,.24);b(0xc8452e,1.2,1.2,.35,.24,.22,.24);sign(0,3.2,-1.42,3.3,'#1a0e08','#ffb45a');const s=glow(0xffa04a,3.2,.4);s.position.set(0,2.5,-.8);g.add(s);}
  else if(place==='stands'){for(let i=0;i<3;i++){b(0x5a4436,0,.28+i*.28,-.25-i*.75,3.9,.56+i*.55,.74);b(0xb8884e,0,.58+i*.555,-.25-i*.75,3.9,.06,.74);}for(const x of[-1.9,1.9])b(0x8a94a8,x,1.3,-1.0,.07,1.5,2.1);}
  else if(place==='flood'){add(g,G.box,lam(0x1a6a7c,{transparent:true,opacity:.62,depthWrite:false,emissive:0x06303a}),0,.4,0,4,.06,4);for(const[x,z,l]of[[-.9,.6,1.3],[.8,-.9,1],[.3,1.4,.8]])b(0x8fe0ea,x,.44,z,l,.012,.04,'bas');turners.push(()=>{g.position.y=.07*Math.sin(time*1.3+(g.id%7));});}
  else if(place==='ropes'||place==='corner'){ // the edge of a fighting ring, and the post where two edges meet
    const post=(x,z)=>{y(0x8a2f1c,x,.75,z,.13,1.5);y(0xd9a441,x,1.52,z,.17,.1);y(0x3a2a22,x,.06,z,.3,.12);};
    if(place==='ropes'){for(const[h,k]of[[.5,0xe8dcc8],[.88,0xc8452e],[1.26,0xe8dcc8]])b(k,0,h,0,4.02,.07,.07);post(-2,0);b(0x6a3a26,0,.09,0,4,.18,.3);}else post(0,0);}
  else if(place==='ringmat'){ // seven tiles by five, drawn from the tile in the middle
    b(0x8a6440,0,.03,0,31,.05,23);for(const x of[-15,15])b(0x6a2416,x,.035,0,.5,.05,23);for(const z of[-11,11])b(0x6a2416,0,.035,z,31,.05,.5);const o=new THREE.Mesh(new THREE.RingGeometry(4.6,5.1,40),pm(0x7a2a18,'bas'));o.rotation.x=-Math.PI/2;o.position.y=.065;g.add(o);
    for(let i=0;i<8;i++){const a=i*TAU/8,m=b(0x6a3420,Math.sin(a)*3,.045,Math.cos(a)*3,.35,.04,2.2);m.rotation.y=a;}}
  else if(place==='barrier'){for(const x of[-1.7,1.7]){y(0x3a2a22,x,.06,0,.4,.12);y(0xd9a441,x,.6,0,.08,1.1);add(g,G.ball,pm(0xd9a441),x,1.2,0,.13);}for(let i=0;i<8;i++)b(i%2?0xf0ece0:0xc8452e,-1.49+i*.425,1,0,.425,.14,.1);sign(0,.72,.06,1.7,'#8a2f1c','#fff0d8');}
  else if(place==='rail'){b(0xd9a441,0,1.12,-1.6,4,.09,.13);b(0x8a94a8,0,.6,-1.6,4,.05,.05);for(let i=0;i<6;i++)b(0x8a94a8,-1.9+i*.76,.56,-1.6,.06,1.1,.06);}
  // the water stands still: icicles all round the bowl, and a hump of ice under them
  else if(place==='fountain'&&art==='frozen'){y(0xa8b4b8,0,.3,0,1.65,.6);add(g,G.sc,ICE,0,.58,0,1.5,.16,1.5);y(0xb0babc,0,.9,0,.2,1.2);y(0xa8b4b8,0,1.5,0,.72,.16);add(g,G.sc,ICE,0,1.6,0,.66,.2,.66);y(0xd9a441,0,1.85,0,.08,.5);add(g,G.cone,ICE,0,2.3,0,.2,.7,.2);
    for(let i=0;i<14;i++){const a=i*TAU/14,h=.35+.5*h1(i,1),m=add(g,G.cone,ICE,Math.sin(a)*.68,1.44-h/2,Math.cos(a)*.68,.09,h,.09);m.rotation.x=Math.PI;}for(let i=0;i<7;i++){const a=i*TAU/7+.3;add(g,G.sc,ICE,Math.sin(a)*.75,.68,Math.cos(a)*.75,.36,.1+.14*h1(i,2),.3);}}
  else if(place==='fountain'){y(0xc8bca4,0,.3,0,1.65,.6);add(g,G.sc,lam(0x5fd0e8,{emissive:0x144858}),0,.6,0,1.48,.05,1.48);y(0xd9cdb4,0,.9,0,.2,1.2);y(0xc8bca4,0,1.5,0,.72,.16);add(g,G.sc,lam(0x7fe0f0,{emissive:0x1a5868}),0,1.59,0,.62,.04,.62);y(0xd9a441,0,1.85,0,.08,.5);
    const drops=[];for(let i=0;i<18;i++){const o=add(g,G.ball,pm(0xdff8ff,'bas'),0,0,0,.055);drops.push(o);}turners.push(()=>{drops.forEach((o,i)=>{const t=(time*.75+i/18)%1,a=i*2.4;o.position.set(Math.sin(a)*t*1.15,2.1+t*1.5-t*t*3.1,Math.cos(a)*t*1.15);});});}
  else if(place==='tree'){modelOr(g,'tree',simple(()=>{b(0x9a8a74,0,.3,0,2,.6,2);b(0x4a3424,0,.61,0,1.8,.04,1.8);y(0x6a4a30,0,1.7,0,.17,2.3);for(const[x,yy,z,k]of[[0,3.5,0,1.25],[.8,3,.3,.85],[-.75,3.1,-.3,.9],[.1,3.1,-.8,.8],[-.15,2.95,.8,.75]])add(g,G.ico,pm(k>1?0x4a9a52:0x3a8444),x,yy,z,k);}));}
  else if(place==='statue'){b(0x8a8c90,0,.4,0,1.9,.8,1.9);b(0xa8aaac,0,1.0,0,1.4,.5,1.4);y(0xb08a4a,0,1.9,0,.16,1.4);add(g,G.ball,pm(0xc8a05a),0,3.1,0,.72);for(const k of[0,1]){const o=new THREE.Mesh(new THREE.TorusGeometry(1.1+k*.18,.045,8,40),pm(0xe0c080));o.position.set(0,3.1,0);o.rotation.set(1.25-k*.5,.35+k*.5,0);g.add(o);}sign(0,.42,.96,1.6,'#2a2c30','#f0e0b0');}
  else if(place==='elevator'){b(0x20242e,0,.06,0,3.5,.12,3.5);for(const x of[-1.6,1.6])for(const z of[-1.6,1.6])b(0x8a94a8,x,6,z,.2,12,.2);for(let i=1;i<5;i++){for(const k of[-1.6,1.6]){b(0x5a6580,0,i*2.9,k,3.3,.14,.14);b(0x5a6580,k,i*2.9,0,.14,.14,3.3);}}
    const gm=lam(0x8fd8ff,{transparent:true,opacity:.13,depthWrite:false});for(const k of[-1.6,1.6]){add(g,G.box,gm,k,6,0,.04,11.8,3.1);if(k<0)add(g,G.box,gm,0,6,k,3.1,11.8,.04);}
    const car=new THREE.Group();add(car,G.box,pm(0x39445e),0,.12,0,2.8,.16,2.8);add(car,G.box,pm(0x39445e),0,2.7,0,2.8,.16,2.8);add(car,G.box,pm(0xffe2a0,'bas'),0,2.58,0,1.6,.06,1.6);for(const x of[-1.3,1.3])for(const z of[-1.3,1.3])add(car,G.box,pm(0xd9a441),x,1.4,z,.1,2.6,.1);const gl=glow(0xffd890,4.5,.5);gl.position.y=1.6;car.add(gl);g.add(car);
    for(const x of[-.5,.5])b(0x10141e,x,6,-1.5,.05,12,.05);turners.push(()=>{const u=(time*.09)%1,k=u<.2?0:u<.5?(u-.2)/.3:u<.7?1:1-(u-.7)/.3;car.position.y=8.4*ease(clamp(k,0,1));});sign(0,3.1,1.72,2.6,'#0c1830','#ffe2a0');}
  else if(place==='engine'){b(0x2a2420,0,.15,0,3.6,.3,3.6);y(0x6a4a38,0,2.1,-.2,1.2,3.7);for(const yy of[.8,2.1,3.4])y(0xa87a4c,0,yy,-.2,1.27,.16);y(0x4a3830,0,4.6,-.2,.42,1.5);for(const x of[-1.45,1.45]){y(0x8a94a8,x,1.4,.5,.2,2.6);const p=add(g,G.cyl,pm(0xc8d0e0),x,2.9,.5,.11,1.2,.11),h=add(g,G.box,pm(0xffb03a),x,3.5,.5,.42,.2,.42);turners.push(()=>{const k=Math.sin(time*2.6+(x>0?Math.PI:0))*.42;p.position.y=2.9+k;h.position.y=3.5+k;});}
    add(g,G.sc,pm(0xff7a2a,'bas'),0,1.45,.98,.36,.12,.36).rotation.x=Math.PI/2;add(g,G.box,pm(0x20242e),0,1.45,1.06,.1,.8,.05);const s=glow(0xff8a3a,3.6,.7);s.position.set(0,1.45,1.3);g.add(s);throb(s,.5,.25,5.2);sign(0,.5,1.1,1.9,'#1a1008','#ffb45a');}
  else if(place==='tank'){y(0x39505a,0,.3,0,1.6,.6);y(0x39505a,0,5,0,1.6,.3);add(g,G.sc,lam(0x2fc8d8,{transparent:true,opacity:.32,depthWrite:false,emissive:0x0c5866}),0,2.7,0,1.45,4.4,1.45);for(let i=0;i<4;i++){const a=i/4*TAU+.78;b(0x8aa0a4,Math.cos(a)*1.5,2.7,Math.sin(a)*1.5,.12,4.4,.12);}
    const fish=[];for(let i=0;i<7;i++){const f=new THREE.Group(),c=pm([0xffa04a,0xfff0a0,0xff6a8a][i%3]);add(f,G.oct,c,0,0,0,.24,.13,.07);add(f,G.cone,c,-.26,0,0,.1,.18,.04).rotation.z=-Math.PI/2;g.add(f);fish.push(f);}turners.push(()=>fish.forEach((f,i)=>{const a=time*(.35+i*.05)*(i%2?1:-1)+i*1.7,q=.6+.12*(i%4);f.position.set(Math.cos(a)*q,1.2+i*.5+Math.sin(time+i)*.15,Math.sin(a)*q);f.rotation.y=-a+(i%2?-1:1)*Math.PI/2;}));const s=glow(0x3fe8f0,5,.35);s.position.y=2.6;g.add(s);}
  else if(place==='pool'){y(0x8aa0a4,0,.22,0,1.9,.44);const w=add(g,G.sc,pm(0x0a4a58),0,.42,0,1.65,.06,1.65);w.material=lam(0x0e6a7c,{emissive:0x0a4a58});for(const r of[.6,1.1]){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.025,6,36),pm(0x8ff4ff,'bas'));o.rotation.x=Math.PI/2;o.position.y=.47;g.add(o);turners.push(()=>{const k=((time*.25+r)%1);o.scale.setScalar(.35+k*.85);});}for(const x of[-.3,.3])b(0xe0702a,x,.85,-1.75,.07,1.3,.07);b(0xe0702a,0,1.45,-1.75,.67,.07,.07);const s=glow(0x3fe8f0,5,.5);s.position.y=.9;g.add(s);}
  else if(place==='banquet'){modelOr(g,'galatable',simple(()=>{y(0xf6efe2,0,.52,0,.92,.94);y(0xfffaf0,0,1.0,0,1.02,.05);y(0xd9a441,0,.09,0,.96,.06);for(let i=0;i<4;i++){const a=i*TAU/4+.78;y(0xffffff,Math.cos(a)*.62,1.04,Math.sin(a)*.62,.17,.02);y(0xffe9a8,Math.cos(a+.42)*.6,1.12,Math.sin(a+.42)*.6,.04,.18);}
    y(0xd9a441,0,1.2,0,.06,.4);for(const[x,z]of[[0,0],[.2,0],[-.2,0]]){y(0xfff6e0,x,1.5,z,.035,.24);add(g,G.ball,pm(0xffc860,'bas'),x,1.67,z,.045,.075,.045);}b(0xd9a441,0,1.38,0,.46,.04,.04);for(const[x,z,k]of[[.17,.2,0xd23a5a],[-.16,.2,0xf0a0b8],[.02,-.24,0xf6e0e6]])add(g,G.ball,pm(k),x,1.12,z,.12);}));const s=glow(0xffd080,1.5,.5);s.position.set(0,1.6,0);g.add(s);
    for(const[x,z,a]of[[-1.3,0,90],[1.3,0,-90],[0,-1.3,0],[0,1.3,180]])galaChair(x,z,a);}
  else if(place==='piano'){modelOr(g,'piano',simple(()=>{b(0x14141c,0,.98,-.1,2.5,.36,1);b(0x14141c,.2,1.02,-.95,1.9,.28,.9);b(0xf6f4ec,0,1.12,.46,2.2,.05,.26);for(let i=0;i<14;i++)if(i%7!==2&&i%7!==6)b(0x08080c,-1+i*.155,1.16,.42,.07,.05,.16);for(const[x,z]of[[-1.1,.3],[1.1,.3],[.2,-1.2]])y(0x14141c,x,.4,z,.07,.8);const l=b(0x1c1c28,-.05,1.72,-.95,2.3,.06,1.5);l.rotation.x=0;l.rotation.z=.5;b(0xd9a441,.55,1.45,-.5,.04,.7,.04);b(0x14141c,0,1.42,.12,1.1,.4,.05);b(0xffffff,0,1.44,.16,.5,.32,.02);}));galaChair(0,1.15,180);}
  else if(place==='chandelier'){const Y=(map&&map.data&&map.data.height||3.6)-.1;y(0xd9a441,0,Y-.6,0,.03,1.2);for(const[r,yy,n]of[[1.5,Y-1.7,14],[.9,Y-1.15,9]]){const o=new THREE.Mesh(new THREE.TorusGeometry(r,.05,6,28),pm(0xd9a441));o.rotation.x=Math.PI/2;o.position.y=yy;g.add(o);for(let i=0;i<n;i++){const a=i/n*TAU;y(0xfff6e0,Math.cos(a)*r,yy+.12,Math.sin(a)*r,.035,.2);add(g,G.ball,pm(0xffd890,'bas'),Math.cos(a)*r,yy+.28,Math.sin(a)*r,.05,.09,.05);if(i%2)add(g,G.oct,pm(0xdff4ff),Math.cos(a)*r,yy-.2,Math.sin(a)*r,.05,.14,.05);}}const s=glow(0xffdca0,6.5,.55);s.position.y=Y-1.5;g.add(s);}
  else if(place==='carpet'){b(0x5e1424,0,.02,0,3,.03,4);for(const x of[-1.4,1.4])b(0x8a6426,x,.025,0,.12,.03,4);}
  else if(place==='cart'){for(const x of[-.55,.55])b(0x8a94a8,x,.06,0,.09,.08,4);for(let i=0;i<5;i++)b(0x4a3424,0,.03,-1.6+i*.8,1.7,.05,.26);modelOr(g,'minecart',simple(()=>{b(0x5a4638,0,.86,0,1.5,.86,2.1);b(0x2a2420,0,1.28,0,1.36,.06,1.96);for(const x of[-.62,.62])for(const z of[-.6,.6]){const w=y(0x2c3038,x,.3,z,.27,.1);w.rotation.z=Math.PI/2;}for(let i=0;i<9;i++){const m=add(g,G.oct,pm([0x7a6a5c,0xc87a3a,0x5a5048][i%3]),-.4+(i%3)*.4,1.36+(i%2)*.1,-.65+(i/3|0)*.6,.32,.26,.32);m.rotation.set(i,i*2,i*3);}}));}
  else if(place==='crystals'){const cold=viewSet==='comet',C=cold?[0x7fe0ff,0xc8f6ff,0x4aa8d8]:[0xff8a3a,0xffb45a,0xe85a2a];tint(modelOr(g,'crystals',simple(()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.25+i*.13,h=.6+((i*7)%5)*.32,m=add(g,G.cone,pm(C[i%3],'bas'),Math.cos(a)*r,h/2,Math.sin(a)*r,.2,h,.2);m.rotation.set(Math.sin(a)*.35,a,-Math.cos(a)*.35);}for(let i=0;i<6;i++){const a=i*1.05;add(g,G.oct,pm(cold?0x4a7488:0x4a3a32),Math.cos(a)*1.3,.15,Math.sin(a)*1.3,.45,.35,.42).rotation.set(i,i*2,0);}})),C[cold?0:2]);const s=glow(C[0],5,.6);s.position.y=.9;g.add(s);throb(s,.5,.14,1.7,g.id);}
  // a dark rock split open, with cut stones in it that catch the light. A colour in the name of the object is the colour of all of them
  else if(place==='gems'){const C=/violet|purple/i.test(name)?[0xb45cff,0xd09aff,0x8a3ae0]:/green/i.test(name)?[0x3fe0a8,0x9affc8,0x18b070]:/blue/i.test(name)?[0x4aa0ff,0xa8d8ff,0x2468e8]:/red/i.test(name)?[0xff4a5a,0xff9a98,0xd01838]:[0xb45cff,0x3fe0a8,0x4aa0ff];const one=/violet|purple|green|blue|red/i.test(name);
    const stones=c=>{for(let i=0;i<7;i++){const a=i*.9;add(g,G.oct,pm(0x3a3038),Math.cos(a)*1.05,.3,Math.sin(a)*1.05,.62,.6,.55).rotation.set(i,i*2,0);}
      for(let i=0;i<11;i++){const a=i*2.4,r=.15+i*.075,m=add(g,G.oct,pm(c[i%c.length],'bas'),Math.cos(a)*r,.55+((i*5)%4)*.22,Math.sin(a)*r,.17+(i%3)*.05,.32+(i%4)*.07,.17+(i%3)*.05);m.rotation.set(Math.sin(a)*.5,a,-Math.cos(a)*.5);}};
    if(one)tint(modelOr(g,'crystals',simple(()=>stones(C)),.9),C[2]);else C.forEach((c,i)=>{const h=tint(modelOr(g,'crystals',simple(()=>stones([c])),1),c);h.scale.setScalar(.55);h.position.set(Math.cos(i*2.1)*.75,0,Math.sin(i*2.1)*.75);h.rotation.y=i*2;});
    const ss=C.map((c,i)=>{const s=glow(c,3.4,.6);s.position.set(Math.cos(i*2.1)*.5,1,Math.sin(i*2.1)*.5);g.add(s);return s;});turners.push(()=>ss.forEach((s,i)=>{s.material.opacity=.35+.35*Math.max(0,Math.sin(time*1.6+i*2.1));}));}
  else if(place==='borer'){const ring=new THREE.Mesh(new THREE.RingGeometry(.2,1.9,36),pm(0xff7a1a,'bas'));ring.rotation.x=-Math.PI/2;ring.position.y=.05;g.add(ring);
    modelOr(g,'drillframe',simple(()=>{for(let i=0;i<4;i++){const a=i*TAU/4+.785,x=Math.cos(a)*1.75,z=Math.sin(a)*1.75;b(0x4a4e58,x,4,z,.34,8,.34);b(0xffc020,x,1.2,z,.4,.5,.4);b(0x2a2e38,x,.12,z,.9,.24,.9);}
    for(const yy of[3.1,5.4,7.9]){y(0x5a606c,0,yy,0,1.75,.34);y(0xc87a2a,0,yy+.2,0,1.8,.08);}y(0x7a808c,0,5.6,0,1.2,4.8);for(let i=0;i<6;i++){const a=i*TAU/6;y(0x8a3a1a,Math.cos(a)*1.3,5.6,Math.sin(a)*1.3,.13,4.6);}}));
    const bit=new THREE.Group();g.add(bit);modelOr(bit,'drillbit',bit=>{const c=add(bit,G.cone,pm(0xb8c0cc),0,1.55,0,1.15,2.9,1.15);c.rotation.x=Math.PI;for(let i=0;i<14;i++){const u=i/14,a=u*TAU*2.4,r=.12+u*1.05;add(bit,G.box,pm(0xe08a3a),Math.cos(a)*r,.2+u*2.7,Math.sin(a)*r,.3,.16,.3).rotation.y=-a;}});turners.push(()=>{bit.rotation.y=time*2.4;});
    sign(0,4.3,1,2.4,'#1a1008','#ffb45a');const s=glow(0xff7a2a,8,.7);s.position.y=.9;g.add(s);throb(s,.6,.2,7);for(const x of[-1.75,1.75]){const l=glow(0xff3020,1.6,.8);l.position.set(x,7.7,1.75);g.add(l);}}
  // The front of the ship: a window over a desk of instruments. The helm has two seats and the yokes as well, and "bow" is the same without them.
  else if(place==='helm'||place==='bow'){
    const K=viewSet==='kestrel',f1=K?0x7c889e:0x4a3626,f2=K?0xe07c34:0xa87a4c;b(f1,0,.55,-1.72,4,1.1,.3);b(f1,0,3.2,-1.72,4,.6,.3);b(f2,0,1.12,-1.62,4,.07,.16);b(f2,0,2.88,-1.62,4,.07,.16);for(const x of[-1.93,0,1.93])b(K?0x9aa6ba:0x6a4a34,x,2,-1.7,x?.16:.09,1.8,.2);
    add(g,G.box,lam(0x9fd0ff,{transparent:true,opacity:.09,depthWrite:false}),0,2,-1.72,3.9,1.75,.03);
    modelOr(g,'controldesk',simple(()=>{b(0x2a2e38,0,.42,-1.12,3.9,.84,.95);const top=b(0x3a4150,0,.93,-1.1,3.9,.08,1.05);top.rotation.x=.24;
    for(const[x,w,c]of[[-1.35,.8,0x1c5a78],[0,1.1,0x1c5a78],[1.35,.8,0x6a4312]]){const e=b(0x101218,x,1.3,-1.4,w+.1,.52,.06),f=b(c,x,1.3,-1.36,w,.42,.02,'bas');e.rotation.x=f.rotation.x=-.2;for(let i=0;i<4;i++){const l=b(c===0x1c5a78?0x7fe4ff:0xffc870,x-w*.1+(i%2)*.06,1.17+i*.085,-1.325+i*-.017,w*(.75-.13*((i*3+(x>0?1:0))%4)),.03,.01,'bas');l.rotation.x=-.2;}}
    for(let i=0;i<22;i++){const r=i%2,x=-1.8+(i>>1)*.36,o=b([0xffb03a,0x5fe08a,0x4fe0ff,0xff5a3a,0xe8e0d0][(i*7)%5],x,r?.9:1.0,r?-.75:-1.08,.13,.06,.1,'bas');o.rotation.x=.24;}}));
    const s=glow(0x5fc8ff,2.6,.22);s.position.set(0,1.35,-1.1);g.add(s);throb(s,.2,.05,2.3,g.id);
    if(place==='helm')for(const x of[-.95,.95]){modelOr(g,'pilotseat',simple(()=>{y(0x6a7484,0,.25,0,.1,.5);y(0x20283a,0,.04,0,.42,.08);b(0x7a4a2c,0,.58,0,.82,.18,.8);b(0x8a5834,0,1.2,-.43,.8,1.15,.16);b(0x8a5834,0,1.92,-.45,.46,.3,.14);for(const i of[-.47,.47])b(0x3a4150,i,.86,-.05,.1,.08,.6);}),.95).position.set(x,0,.62);g.children[g.children.length-1].rotation.y=Math.PI-x*.12;
      const k=y(0x5a5e66,x,1.08,-.4,.035,.36);k.rotation.x=.5;y(0x2a2624,x,.96,-.46,.09,.08);const c=y(0x2a2624,x,1.24,-.31,.03,.46);c.rotation.z=Math.PI/2;const m=y(0xa8673c,x,1.24,-.31,.075,.1);m.rotation.x=Math.PI/2;for(const i of[-.23,.23]){y(0x8a4a2c,x+i,1.3,-.31,.04,.2);y(0x2a2624,x+i,1.41,-.31,.03,.04);}}
  }
  // A window to sit at, with the stars in it.
  else if(place==='glass'){
    const wood=viewSet==='wren',c=wood?0x4a3626:0x8a96aa,t=wood?0xa87a4c:0xe07c34;b(c,0,.55,-1.72,4,1.1,.3);b(c,0,3.2,-1.72,4,.6,.3);b(t,0,1.12,-1.62,4,.05,.14);b(t,0,2.88,-1.62,4,.05,.14);for(const x of[-1.93,1.93])b(c,x,2,-1.7,.16,1.8,.24);
    add(g,G.box,lam(0x9fd0ff,{transparent:true,opacity:.08,depthWrite:false}),0,2,-1.72,3.8,1.75,.03);b(0x2c3850,0,.24,-1.12,4,.48,.8);b(wood?0x8c4a34:0xc86a34,0,.56,-1.12,3.9,.16,.86);b(wood?0x8c4a34:0xc86a34,0,.88,-1.5,3.9,.42,.14);for(const x of[-.65,.65])b(0x5a2c18,x,.57,-1.1,.02,.17,.86);
  }
  // Where an engineer works: a control desk under a big screen that shows the engine.
  else if(place==='station'){
    const h=modelOr(g,'controldesk',simple(()=>{b(0x2a2e38,0,.42,-.87,3.6,.84,.95);const o=b(0x3a4150,0,.93,-.85,3.6,.08,1.05);o.rotation.x=.24;for(let i=0;i<12;i++)b([0xffb03a,0x5fe08a,0x4fe0ff,0xff5a3a][(i*7)%4],-1.5+i*.27,.98,-.75,.13,.06,.1,'bas');}));h.position.z=-.55;
    b(0x2a3042,0,2.5,-1.93,3.3,1.5,.12);b(0xe07c34,0,1.72,-1.92,3.3,.05,.16);b(0x0a1e30,0,2.5,-1.86,3.12,1.34,.02,'bas');
    b(0x2a5a74,0,2.5,-1.845,.34,1.2,.01,'bas');for(let i=0;i<4;i++){b(0x6fe4f4,0,2.72+i*.11,-1.835,.22,.07,.01,'bas');b(0xff9a4a,0,2.28-i*.11,-1.835,.22,.07,.01,'bas');}b(0xf4fbff,0,2.5,-1.83,.46,.2,.01,'bas');for(const x of[-1,1]){b(0xd8c8ff,x*.5,2.5,-1.835,.5,.05,.01,'bas');for(let i=0;i<5;i++)b(i%2?0x3aa0b8:0x6fe4f4,x*1.12,2.94-i*.21,-1.835,.75-.14*((i*3+(x>0?1:0))%4),.05,.01,'bas');}
    const s=glow(0x5fc8ff,3,.2);s.position.set(0,2.4,-1.5);g.add(s);throb(s,.17,.05,2.1,g.id);
  }
  // Flasks of antimatter. Magnets hold it in the middle of each one, away from the glass.
  else if(place==='pods'){
    b(0x2a3042,0,1.6,-1.8,3.7,3.2,.3);for(const x of[-1.8,0,1.8])b(0x8a96aa,x,1.6,-1.4,.1,3.2,.9);for(const yy of[.12,1.62,3.12])b(0x8a96aa,0,yy,-1.4,3.7,.12,.95);b(0xe07c34,0,1.62,-.91,3.7,.05,.03);b(0xe07c34,0,3.12,-.91,3.7,.05,.03);
    for(const yy of[.2,1.7])for(const x of[-1.35,-.45,.45,1.35]){for(const q of[.1,1.08]){y(0xc89a4a,x,yy+q,-1.35,.32,.16);y(0x39445e,x,yy+(q<1?.2:.98),-1.35,.24,.08);}add(g,G.sc,lam(0xcfeaff,{transparent:true,opacity:.2,depthWrite:false}),x,yy+.59,-1.35,.27,.72,.27);add(g,G.ball,pm(0xffa050,'bas'),x,yy+.59,-1.35,.1,.2,.1);b(0x5fe08a,x,yy+1.08,-1.02,.09,.05,.02,'bas');}
    const s=[.79,2.29].map(yy=>{const o=glow(0xff8a3a,3.2,.4);o.scale.set(4,1.5,1);o.position.set(0,yy,-1);g.add(o);return o;});turners.push(()=>s.forEach((o,i)=>{o.material.opacity=.32+.1*Math.sin(time*1.7+i*2+g.id);}));
  }
  // The heart of a big ship. Matter comes down from the ceiling and antimatter up from the floor, held off the glass by rings of magnets. They meet in the chamber in
  // the middle, and what that makes leaves through two conduits to the engines outside. It stands from the floor to the ceiling, and the conduits reach to the walls.
  else if(place==='warpcore'){
    const px=placeK>=0?placeK%map.W:0,pz=placeK>=0?placeK/map.W|0:0,room=placeK>=0?topAt(px,pz):7,k=Math.min(1,room/7),top=room/k,mid=3.2,C=new THREE.Group();let key='warpcore'+room+':';C.scale.setScalar(k);g.add(C);g=C;
    const ring=(c,yy,r,t,o)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32),pm(c,o));m.rotation.x=Math.PI/2;m.position.y=yy;g.add(m);return m;},lathe=(c,pts)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),32),pm(c));m.material.side=THREE.DoubleSide;g.add(m);return m;};
    const lit=[],seg=(geo,x,yy,r,len,cold,hot,d)=>{const m=bas(cold),o=add(g,geo,m,x,yy,0,r,len,r);lit.push({m,cold:new THREE.Color(cold),hot:new THREE.Color(hot),d});return o;};
    // the two ends, in the floor and in the ceiling
    for(const[y0,s]of[[0,1],[top,-1]]){const at=p=>p.map(q=>[q[0],y0+s*q[1]]);lathe(0x4a5670,at([[1.85,0],[1.85,.1],[1.7,.18],[1.12,.18]]));lathe(0x8a96aa,at([[1.12,.18],[1.12,.34],[.98,.42],[.74,.46],[.66,.62],[.4,.62]]));ring(0xc89a4a,y0+s*.36,1.1,.045);ring(s>0?0xffa050:0x7fe8ff,y0+s*.2,1.45,.05,'bas');for(let i=0;i<8;i++){const a=i*TAU/8+.39,m=b(0xc89a4a,Math.sin(a)*1.45,y0+s*.26,Math.cos(a)*1.45,.16,.12,.24);m.rotation.y=a;}}
    // the two columns: glass, what burns in it, the magnets round it, and four struts
    for(const[a,z,cold,hot]of[[.6,2.08,0xa8440e,0xfff0d0],[4.6,top-.6,0x1c86a8,0xeaffff]]){const up=a>mid,n=Math.max(2,Math.round((z-a)/.36)),l=(z-a)/n;add(g,G.sc,lam(0xd8f0ff,{transparent:true,opacity:.17,depthWrite:false}),0,(a+z)/2,0,.47,z-a,.47);
      for(let i=0;i<n;i++)seg(G.sc,0,a+l*(i+.5),.33,l*.8,cold,hot,(up?i:n-1-i)+.5);
      for(let i=0;i<=n;i++){ring(i%2?0x5c6880:0xc89a4a,a+l*i,.5,i%2?.05:.075);}
      for(let i=0;i<4;i++){const q=i*TAU/4+TAU/8,x=Math.sin(q)*.86,w=Math.cos(q)*.86;y(0x8a96aa,x,(a+z)/2,w,.05,z-a+.3);for(const v of[.25,.75]){const m=b(0x39445e,x*.82,a+(z-a)*v,w*.82,.1,.14,.42);m.rotation.y=q;}}
      const spin=new THREE.Group(),yy=a+(z-a)*.5;spin.userData.own=true;spin.position.y=yy;const t=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,8,32),pm(0xc89a4a));t.rotation.x=Math.PI/2;spin.add(t);for(let i=0;i<6;i++){const q=i*TAU/6,m=add(spin,G.box,pm(0xdfe6ee),Math.sin(q)*.68,0,Math.cos(q)*.68,.2,.26,.12);m.rotation.y=q;add(spin,G.box,pm(up?0x7fe8ff:0xffa050,'bas'),Math.sin(q)*.745,0,Math.cos(q)*.745,.09,.14,.02).rotation.y=q;}g.add(spin);turners.push(()=>{spin.rotation.y=time*(up?.7:-.7);spin.position.y=yy+.22*Math.sin(time*.8+(up?0:2));});}
    // the chamber
    const ch=modelOr(g,'warpchamber',simple(()=>{y(0xc4ccd6,0,1.17,0,.95,1.5);for(const q of[.1,.36,1.98,2.5])y(0xc89a4a,0,q,0,.85,.14);y(0x39445e,0,1.3,0,.6,2.4);for(const x of[-1.05,1.05]){const m=y(0x8a96aa,x,1.17,0,.34,.5);m.rotation.z=Math.PI/2;}const e=new THREE.Mesh(new THREE.TorusGeometry(.42,.08,8,28),pm(0xc89a4a));e.position.set(0,1.17,.95);g.add(e);const f=y(0xf4fbff,0,1.17,.92,.4,.08,'bas');f.rotation.x=Math.PI/2;}));ch.position.y=mid-1.17;
    // the conduits, each as long as it is to the wall on its side
    if(k===1){const ux=Math.round(Math.cos(g.parent.rotation.y)),uz=-Math.round(Math.sin(g.parent.rotation.y));
      const far=[];for(const s of[-1,1]){let n=0;if(placeK>=0)while(n<12){const x=px+ux*s*(n+1),z=pz+uz*s*(n+1);if(x<0||z<0||x>=map.W||z>=map.H||map.g[z][x]===1)break;n++;}far.push(n);
        const from=1.15,to=n*CELL+2,m=Math.max(1,Math.round((to-from-.2)/.8)),l=(to-from-.2)/m,lie=(c,x,r,w,o)=>{const q=add(g,G.sc,pm(c,o),s*x,mid,0,r,w,r);q.rotation.z=Math.PI/2;return q;};
        for(let i=0;i<m;i++){const x=from+l*(i+.5);seg(G.sc,s*x,mid,.2,l,0x6a56b0,0xffffff,-(i+1)).rotation.z=Math.PI/2;for(const q of[0,1,2,3]){const w=q*TAU/4+TAU/8,e=b(0x5c6880,s*x,mid+Math.cos(w)*.25,Math.sin(w)*.25,l,.12,.12);e.rotation.x=w;}lie(i%3?0x8a96aa:0xc89a4a,x+l/2,i%3?.32:.38,.14);if(n&&i%5===2){b(0x5c6880,s*(x+l/2),(mid+top)/2+.15,0,.09,top-mid-.3,.09);b(0x5c6880,s*(x+l/2),top-.06,0,.5,.12,.5);}}
        lie(0x8a96aa,to-.1,.85,.2);lie(0xc89a4a,to-.22,.62,.12);lie(0x39445e,to-.3,.46,.2);}key+=far;}
    bake(g,key);
    // One beat: a pulse runs in from both ends, they meet, and the flash runs out along the conduits.
    const add2=(c,x,yy,z,w,h)=>{const o=glow(c,1,.5);o.scale.set(w,h,1);o.position.set(x,yy,z);g.add(o);return o;},lo=add2(0xff8a3a,0,1.5,0,2.6,3.4),hi=add2(0x5fe0ff,0,(4.6+top)/2,0,2.8,top-3.6),fl=add2(0xf0f4ff,0,mid,1.05,2.2,2.2),d=disc(0xff9a4a,3.4,.3);d.position.y=.04;g.add(d);
    const eye=new THREE.Vector3(),beat=(d,sharp)=>Math.pow(.5+.5*Math.cos(TAU*(time/1.7+d*.085)),sharp);turners.push(()=>{
      // the two glows stay on the side of the glass that the player sees
      C.worldToLocal(eye.copy(wCam.position));const w=.62/(Math.hypot(eye.x,eye.z)||1);for(const o of[lo,hi]){o.position.x=eye.x*w;o.position.z=eye.z*w;}
      for(const o of lit)o.m.color.copy(o.cold).lerp(o.hot,.12+.88*beat(o.d,3));const f=beat(-.6,4);fl.material.opacity=.22+.6*f;lo.material.opacity=.34+.26*beat(2,2);hi.material.opacity=.34+.26*beat(3,2);d.material.opacity=.2+.14*beat(4,2);});
  }
  // What drives a small ship: a long engine lying on its side, with a light that runs along its coils.
  else if(place==='drive'){
    modelOr(g,'shipengine',simple(()=>{b(0x2a2420,0,.12,-.1,3.7,.24,2.9);for(const x of[-1.25,1.25]){b(0x4a3830,x,.6,-.1,.34,.9,2.1);b(0xffc020,x,.3,1.02,.36,.12,.05);}
    const lie=(c,x,r,w,k)=>{const o=y(c,x,1.65,-.1,r,w,k);o.rotation.z=Math.PI/2;return o;};
    for(const x of[-1.55,1.55]){lie(0x6a4a38,x,1.12,.42);lie(0xa87a4c,x*.86,1.2,.12);lie(0x3a4150,x*1.14,.7,.16);}
    for(const x of[-.78,-.26,.26,.78]){const t=new THREE.Mesh(new THREE.TorusGeometry(1.02,.12,8,24),pm(0xc87a3a));t.position.set(x,1.65,-.1);t.rotation.y=Math.PI/2;g.add(t);}
    for(let i=0;i<6;i++){const a=i*TAU/6+.5,o=lie(0x8a94a8,0,.055,2.7);o.position.y=1.65+Math.cos(a)*1.16;o.position.z=-.1+Math.sin(a)*1.16;}
    const core=lam(0x8fe8ff,{transparent:true,opacity:.95,emissive:0x3aa8e0}),c=add(g,G.cyl,core,0,1.65,-.1,.5,2.5,.5);c.rotation.z=Math.PI/2;
    for(const x of[-1.1,1.1]){y(0x8a94a8,x,3.05,-1.1,.13,.9);const o=y(0x8a94a8,x,2.65,-1.45,.13,.9);o.rotation.x=Math.PI/2;}
    b(0x2a2e38,0,.62,1.28,1.5,.8,.3);b(0xa87a4c,0,1.04,1.28,1.6,.06,.4);for(const x of[-.45,0,.45]){const d=y(0xe8e0d0,x,.72,1.44,.17,.03);d.rotation.x=Math.PI/2;const n=b(0xc02030,x+.03,.76,1.465,.025,.13,.01,'bas');n.rotation.z=-.5-x;}
    for(let i=0;i<5;i++)b([0x5fe08a,0x5fe08a,0xffb03a,0x5fe08a,0x4fe0ff][i],-.5+i*.25,.42,1.44,.1,.06,.02,'bas');}));
    const s=glow(0x5fd0ff,4.4,.4);s.position.set(0,1.5,.5);g.add(s);const run=glow(0xe8fcff,1.3,.8);g.add(run);
    turners.push(()=>{const k=time*.9%1;run.position.set(-1.2+2.4*k,1.3,.75);run.material.opacity=.75*Math.sin(k*Math.PI);s.material.opacity=.45+.12*Math.sin(time*5);});
  }
  else if(place==='rocks'){modelOr(g,'rockpile',simple(()=>{for(let i=0;i<22;i++){const a=i*2.4,r=.3+(i%8)*.22,k=1.05-(i%4)*.13;const m=add(g,G.oct,pm([0x6a5242,0x57443a,0x7c6250][i%3]),Math.cos(a)*r*.9,.3+(1-r/2)*2.7*((i%5)/4),Math.sin(a)*r*.9,k,k*.85,k);m.rotation.set(i*1.3,i*.7,i);}for(const[x,r]of[[-.9,.5],[.7,-.65]]){const m=b(0x6a4a30,x,1.5,.8,.26,3.2,.26);m.rotation.z=r;}}));}
  else if(place==='light'){const top=clamp(+((map&&map.data||{}).height)||3.5,3.5,10);b(0xfff2c0,0,top-.08,0,.9,.1,.9,'bas');for(const[r,o]of[[1.9,.55],[1.2,.5]]){const d=disc(0xffeaa0,r,o);d.position.y=.05;g.add(d);}const e=new THREE.Mesh(new THREE.RingGeometry(1.72,1.86,32),bas(0xffe08a,{transparent:true,opacity:.8,depthWrite:false}));e.rotation.x=-Math.PI/2;e.position.y=.06;g.add(e);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,1.8,top-.1,24,1,true),bas(0xffeaa8,{transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.y=top/2;g.add(m);}
  else if(place==='bunks'){for(const x of[-1,1]){for(const i of[-.8,.8])for(const z of[-1.65,.3])b(0x5a6272,x+i,1.05,z,.07,2.1,.07);for(const yy of[.5,1.6]){b(0x3a404c,x,yy,-.68,1.6,.08,1.96);b(0x8a919e,x,yy+.1,-.68,1.5,.14,1.86);b(0x5c2430,x,yy+.18,-.35,1.52,.06,1.2);b(0xd8dce2,x,yy+.22,-1.34,.9,.12,.38);}for(let i=0;i<3;i++)b(0x5a6272,x+.8,.55+i*.45,.02,.05,.05,.5);}b(0x3a404c,0,.25,-1.5,.36,.5,.5);b(0x101218,-1,.12,.55,.42,.2,.3);b(0x101218,1,.12,.55,.42,.2,.3);if(art==='hump'){const o=add(g,G.ball,pm(0x5c2430),1,.72,-.45,.42,.26,.62);o.rotation.y=.25;}}
  else if(place==='bars'){if(art==='cage'){for(const s of[-1,1]){for(let i=0;i<6;i++)y(0x9aa4b4,s*1.95,1.7,-.3-i*.32,.045,3.4);for(const yy of[.12,3.36])b(0x6a7484,s*1.95,yy,-.95,.12,.12,1.9);}b(0x5a4a38,0,.3,-1.05,.9,.6,.7);b(0x3a2c22,0,.1,-.35,.26,.2,.26);b(0xffd890,0,.34,-.35,.2,.28,.2,'bas');}for(let i=0;i<13;i++)y(0x9aa4b4,-1.95+i*.325,1.7,0,.045,3.4);for(const yy of[.12,1.2,3.36])b(0x6a7484,0,yy,0,4,.12,.14);}
  else if(place==='banner'){for(const x of[-1.15,1.15]){b(0xa8acb8,x,3.28,-1.72,1.3,.07,.1);b(0x7a1222,x,1.95,-1.74,1.15,2.6,.05);b(0x4a0a16,x,.66,-1.74,1.15,.08,.06);const o=new THREE.Mesh(new THREE.TorusGeometry(.33,.05,8,28),pm(0xdfe6ee));o.position.set(x,2.3,-1.68);g.add(o);b(0xdfe6ee,x,2.3,-1.68,.06,1.15,.05);b(0xdfe6ee,x,1.35,-1.68,.55,.05,.04);}}
  else if(place==='fire'){for(let i=0;i<7;i++){const a=i*2.4,m=b([0x2a2624,0x3a302a,0x1c1a1a][i%3],Math.cos(a)*.7,.16,Math.sin(a)*.6,.9,.26,.34);m.rotation.set(.2*(i%3),a,.25);}const fl=[];for(let i=0;i<9;i++){const a=i*2.4,r=.18+i*.1,m=add(g,G.cone,pm([0xff7a1a,0xffb83a,0xffe08a][i%3],'bas'),Math.cos(a)*r*1.3,.8,Math.sin(a)*r*1.3,.42,1.5,.42);fl.push(m);}const s=glow(0xff7a2a,7.5,.75);s.position.y=1.5;g.add(s);const d=disc(0xff6a1a,3.4,.4);d.position.y=.04;g.add(d);
    turners.push(()=>{fl.forEach((m,i)=>{const k=.75+.35*Math.sin(time*(6+i*.7)+i*2);m.scale.y=(2.7-(i%3)*.5)*k;m.position.y=m.scale.y*.45;});s.material.opacity=.6+.2*Math.sin(time*9+g.id);});}
  else if(place==='fuel'){for(const[x,z]of[[-1.05,-.7],[1.05,-.7],[0,.75]]){y(0xb8bec8,x,1.35,z,.8,2.5);y(0x8c1f2c,x,1.35,z,.815,.34);y(0x6a7484,x,2.66,z,.55,.2);y(0x6a7484,x,.08,z,.88,.16);b(0xffc020,x,2.05,z+.8,.5,.34,.05);b(0x101218,x,2.05,z+.83,.08,.22,.03);}for(const x of[-1.05,1.05])b(0x6a7484,x*.5,2.82,0,1.2,.1,.1);}
  else if(place==='target'){for(const x of[-1.1,1.1]){b(0x4a4e58,x,.9,-1.2,.08,1.8,.08);b(0xe8e2d0,x,1.75,-1.14,1.05,1.7,.05);add(g,G.box,pm(0x20242e),x,1.5,-1.1,.62,.9,.03);const h=add(g,G.cyl,pm(0x20242e),x,2.2,-1.1,.2,.03,.2);h.rotation.x=Math.PI/2;for(const[u,v]of[[.05,1.6],[-.1,1.45],[.12,1.72],[.02,2.2]])b(0xffe9b0,x+u,v,-1.07,.05,.05,.02,'bas');}b(0x6a5a44,0,.22,-.55,3.6,.44,.5);}
  else if(place==='stove'&&art==='ice'){b(0x5e6870,0,.55,-1.1,3.7,1.1,1.1);b(0x2a2e36,0,1.12,-1.1,3.7,.06,1.12);for(const x of[-1.2,0,1.2]){b(0x0c1014,x,.55,-.54,.9,.7,.03);add(g,G.box,ICE,x,.42,-.5,.8,.44,.1);}y(0x7a848c,-1.2,1.55,-1.1,.42,.8);add(g,G.sc,ICE,-1.2,1.96,-1.1,.4,.1,.4);b(0x4c545c,0,2.95,-1.3,3.6,.7,.9);for(let i=0;i<9;i++){const h=.3+.5*h1(i,3),m=add(g,G.cone,ICE,-1.6+i*.4,2.6-h/2,-.95,.08,h,.08);m.rotation.x=Math.PI;}for(const[x,w]of[[.4,.8],[1.4,.5]])add(g,G.sc,ICE,x,1.18,-1,w,.14,.5);}
  else if(place==='stove'){b(0x8a909c,0,.55,-1.1,3.7,1.1,1.1);b(0x2a2e36,0,1.12,-1.1,3.7,.06,1.12);for(const x of[-1.2,0,1.2])b(0x20242e,x,.55,-.54,.9,.7,.03);for(const[x,r,h]of[[-1.2,.42,.8],[0,.5,.66],[1.2,.36,.5]]){y(0xb8c0cc,x,1.15+h/2,-1.1,r,h);y(0x7a4a2a,x,1.16+h,-1.1,r*.9,.02);y(0xff7a2a,x,1.16,-1.1,r*1.1,.03,'bas');}b(0x6a707c,0,2.95,-1.3,3.6,.7,.9);const st=[];for(let i=0;i<6;i++){const s=glow(0xdfe8f0,1,.16);g.add(s);st.push(s);}turners.push(()=>st.forEach((s,i)=>{const t=(time*.35+i/6)%1;s.position.set([-1.2,0,1.2][i%3],1.9+t,-1.1);s.scale.setScalar(.5+t);s.material.opacity=.2*(1-t);}));}
  else if(PT_DATA.PICTURES.includes(place))modelOr(g,place,simple(()=>b(0x3a2c22,0,2.3,-1.86,1.6,1.9,.08))); // made by tools/wallpic.py
  else if(place==='board'&&art==='names'){ // rows of names that somebody has cut, and lines through some of them
    b(0x4a3626,0,1.95,-1.86,3.6,2.5,.08);for(let r=0;r<9;r++)for(let c=0;c<3;c++){const n=3+Math.floor(4*h1(r*3+c,4)),x0=-1.6+c*1.14;for(let i=0;i<n;i++)b(0xd8c8a8,x0+i*.13,2.98-r*.255,-1.81,.08-.03*(i%2),.1,.015);if(h1(r*3+c,6)<.55){const m=b(0xa8a090,x0+n*.06,2.98-r*.255,-1.8,n*.14,.025,.015);m.rotation.z=.05*(r%3-1);}}}
  else if(place==='board'&&(art==='drawings'||art==='letters')){ // what children have drawn: whales, a sun, a person who holds something up
    b(0x7a5a38,0,1.95,-1.86,3.7,2.4,.08);b(0xb89060,0,1.95,-1.82,3.5,2.2,.02);const C=[0x2f6ac8,0x3f9a8a,0x8a5ac0,0xd8743a,0xc8406a],pen=(c,x,h,w,d,t)=>{const m=b(c,x,h,-1.785,w,d,.012);m.rotation.z=t||0;};
    for(let r=0;r<2;r++)for(let i=0;i<4;i++){const q=r*4+i,x=-1.28+i*.86,h=1.42+r*1.05,t=.14*(h1(q,1)-.5),m=b(0xfaf6e8,x,h,-1.8,.74,.82,.012);m.rotation.z=t;b(0xc8402c,x,h+.37,-1.77,.06,.06,.03);
      if(art==='letters'&&q%3){for(let k=0;k<5;k++)pen(0x3a8a4a,x-.04*(k%2),h+.22-k*.11,.5-.1*(k%3),.03,t);continue;}
      if(q%4===3){pen(C[q%5],x,h-.05,.05,.3);pen(C[q%5],x,h+.1,.34,.04,.5);add(g,G.ball,pm(0xe0a880),x,h+.17,-1.78,.07,.07,.01);pen(0x2f6ac8,x,h+.3,.56,.08);continue;}
      add(g,G.ball,pm(C[q%5]),x-.03,h-.04,-1.785,.25,.13,.01);pen(C[q%5],x+.25,h+.03,.16,.07,.6);pen(C[q%5],x+.25,h-.07,.16,.07,-.6);pen(0x20242a,x-.17,h-.01,.03,.03);pen(0x20242a,x-.18,h-.09,.09,.018,-.3);for(let k=0;k<3;k++)pen(0xffc820,x-.1+k*.1,h-.04,.04,.04);if(q%2)add(g,G.ball,pm(0xffc820),x+.22,h+.25,-1.785,.07,.07,.01);else for(let k=0;k<4;k++)pen(0x6ab0e0,x-.25+k*.17,h-.28,.13,.025,k%2?.3:-.3);}}
  else if(place==='board'){b(0x3a2c22,0,1.95,-1.8,3.7,2.3,.1);b(0x8a6a48,0,1.95,-1.74,3.5,2.1,.03);for(let r=0;r<3;r++)for(let i=0;i<7;i++){const x=-1.47+i*.49,q=(i*3+r)%5;b(0xf0ece0,x,1.28+r*.66,-1.71,.36,.46,.02);b([0x4a6a8a,0x8a5a4a,0x5a7a5a,0x7a6a8a,0x9a7a4a][q],x,1.33+r*.66,-1.695,.28,.28,.01);if((i+r*2)%4===0){const m=b(0xc02030,x,1.3+r*.66,-1.68,.42,.05,.01);m.rotation.z=.8;const n=b(0xc02030,x,1.3+r*.66,-1.68,.42,.05,.01);n.rotation.z=-.8;}}for(let i=0;i<5;i++){const m=b(0xc02030,-1.1+i*.55,1.95+.2*(i%2),-1.66,.9,.015,.01);m.rotation.z=.5-(i%3)*.5;}}
  else if(place==='globe'){b(0x2a2e38,0,.45,0,2.9,.9,2.9);b(0x101218,0,.93,0,3,.08,3);for(const x of[-1.45,1.45])b(0x8c1f2c,x,.93,0,.08,.12,3);const e=add(g,G.ball,lam(0x2f8ad8,{transparent:true,opacity:.75,emissive:0x0c3a68}),0,2.05,0,.8),l=new THREE.Group();for(let i=0;i<9;i++){const a=i*2.4,q=-.7+i*.17,c=Math.sqrt(1-q*q);add(l,G.ball,pm(0x7fe08a,'bas'),Math.cos(a)*c*.76,q*.76,Math.sin(a)*c*.76,.2,.14,.2);}l.position.y=2.05;g.add(l);const o=add(g,G.cyl,pm(0xff4a3a,'bas'),0,2.45,0,.035,1.9);turners.push(()=>{l.rotation.y=time*.4;e.rotation.y=time*.4;o.visible=time%1.4<1;});const s=glow(0x5fc8ff,4.4,.5);s.position.y=2;g.add(s);}
  else if(place==='drill'){for(const z of[-1.3,1.3]){b(0x4a4e58,0,.55,z,2.6,1.1,.3);b(0xffc020,0,1.12,z,2.6,.06,.34);}const m=add(g,G.cyl,pm(0x8a909c),0,2,-.3,1.05,2.7,1.05);m.rotation.x=Math.PI/2;const h=modelOr(g,'drillbit',simple(()=>{const c=add(g,G.cone,pm(0xb8c0cc),0,.95,0,1.05,1.9,1.05);c.rotation.x=Math.PI;for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(1.0-i*.18,.09,6,24),pm(0xc87a2a));t.position.y=1.75-i*.32;t.rotation.set(Math.PI/2+.18,.18,0);g.add(t);}}),.95,.72,.95);h.rotation.x=-Math.PI/2;h.position.set(0,2,3);for(let i=0;i<4;i++){const a=i*TAU/4,k=b(0x5a6272,Math.cos(a)*1.05,2+Math.sin(a)*1.05,-.3,.2,.2,2.6);k.rotation.z=a;}b(0x8c1f2c,0,2,-1.75,1.5,1.5,.25);}
  else if(place==='burrow'){add(g,G.ball,pm(0x6a4a2c),0,.05,-.2,1.6,.95,1.4);add(g,G.ball,pm(0x5a3e24),-1.1,.05,.7,.7,.4,.6);for(const[x,yy,z,r]of[[0,.42,1.02,.42],[-1.1,.2,1.2,.24],[1.0,.45,.72,.26]])add(g,G.ball,pm(0x0c0806,'bas'),x,yy,z,r,r,.12);for(let i=0;i<10;i++){const a=i*2.4;add(g,G.cone,pm([0x4f7a34,0x6a9440][i%2]),Math.cos(a)*1.5,.18,Math.sin(a)*1.4,.1,.36,.1);}for(const[x,z]of[[.8,1.5],[-.4,1.6],[1.5,1.1]]){add(g,G.ball,pm(0xc8304e),x,.08,z,.1,.07,.1);}}
  else if(place==='roses'){b(0xd8c8a4,0,.2,0,3.6,.4,1.7);b(0x4a3424,0,.41,0,3.4,.04,1.5);for(let i=0;i<4;i++){const x=-1.28+i*.85,z=(i%2)*.2-.1;if((g.id+i)%4===0){for(const[u,h]of[[-.2,.7],[.05,.85],[.22,.55]])y(0x3f6a30,x+u,.4+h/2,z+u*.6,.03,h);continue;}
      const h=modelOr(g,'rosebush',simple(()=>{y(0x3f6a30,0,.2,0,.05,.4);add(g,G.ball,pm(0x3f7a38),0,.55,0,.44,.44,.44);for(const[u,v,w]of[[.2,.9,.14],[-.2,.8,.2],[.05,.65,.4]])add(g,G.ball,pm([0xd2304e,0xf0a0b0,0xfff0e0][i%3]),u,v,w,.13);}));h.position.set(x,.4,z);h.rotation.y=(g.id+i)*2.4;}}
  // the beach: +z is toward the sea in all of these
  else if(place==='towel'){const c=[[0xd8483a,0xfff0d8],[0x2f7fc8,0xf4f8ff],[0xf0b030,0x9a3a6a],[0x2fa88a,0xf8f0c8],[0x7a5ac0,0xf4d8f0]];for(const x of[-.95,.95]){const k=c[(g.id*3+(x>0?1:0)*2)%5];b(k[0],x,.03,0,1.05,.035,2.5);for(const z of[-1.1,-.95,.95,1.1])b(k[1],x,.034,z,1.05,.035,.07);b(k[1],x,.034,0,.1,.035,1.8);}
    b(0xc89a5a,0,.2,-1.35,.42,.36,.24);b(0xe8c890,0,.4,-1.35,.42,.05,.26);y(0xf4a030,.36,.13,-1.3,.05,.22);}
  else if(place==='parasol'){const c=[[0xe04a3a,0xfff4e0],[0x2f86c8,0xfff4e0],[0xf0a828,0xfff4e0]][g.id%3];y(0xf0e8d8,0,1.45,-.5,.045,2.9);for(let i=0;i<8;i++){const o=new THREE.Mesh(new THREE.ConeGeometry(1.95,.62,3,1,true,i*TAU/8,TAU/8),pm(c[i%2]));o.material.side=THREE.DoubleSide;o.position.set(0,2.95,-.5);g.add(o);}add(g,G.ball,pm(c[0]),0,3.28,-.5,.07);
    for(const x of[-.95,.95]){b(c[0],x,.6,.1,.72,.06,.72);const o=b(c[0],x,1.02,-.4,.72,.9,.05);o.rotation.x=-.28;for(const s of[-.36,.36]){b(0xc89a5a,x+s,.3,.4,.05,.62,.05);b(0xc89a5a,x+s,.55,-.42,.05,1.1,.05).rotation.x=-.24;b(0xc89a5a,x+s,.86,.02,.07,.04,.8);}}
    b(0x3a86b8,0,.2,.1,.46,.4,.34);b(0xf4f8ff,0,.42,.1,.48,.06,.36);y(0xf4a030,.08,.56,.1,.05,.22);}
  else if(place==='beachvolley')BEACHBALL.court(g);
  else if(place==='courtside');// sand that belongs to the court: nobody walks on it
  else if(place==='palm'){let px=0;for(let i=0;i<7;i++){const o=y(i%2?0x9a7448:0x8a663e,px,.35+i*.68,0,.2-i*.012,.74);o.rotation.z=-.05-i*.025;px+=.05+i*.03;}for(let i=0;i<9;i++){const a=i*TAU/9,f=new THREE.Group();f.position.set(px,4.95,0);f.rotation.y=a;g.add(f);for(let k=0;k<4;k++){const o=add(f,G.box,pm([0x3f8a3a,0x57a044][(i+k)%2]),.4+k*.6-k*k*.05,.16-k*k*.13,0,.86,.04,.66-k*.13);o.rotation.z=-.06-k*.24;}}for(let i=0;i<3;i++)add(g,G.ball,pm(0x6a4a2a),px+Math.cos(i*2.1)*.22,4.72,Math.sin(i*2.1)*.22,.15);}
  else if(place==='surfboards'){for(let i=0;i<4;i++){const c=[0xf4d040,0x3fb0c8,0xe8603a,0xf4f0e4][i],o=add(g,G.ball,pm(c),-1.2+i*.8,1.35,-.35,.3,1.35,.05);o.rotation.x=-.12;const s=b([0xe8603a,0xf4f0e4,0xf4f0e4,0x2f6fb8][i],-1.2+i*.8,1.35,-.3,.05,2.2,.02);s.rotation.x=-.12;}b(0x9a7448,0,1.1,-.5,3.5,.09,.09);for(const x of[-1.7,1.7])b(0x9a7448,x,.75,-.5,.1,1.5,.1);}
  else if(place==='lifeguard'){for(const x of[-.8,.8])for(const z of[-.7,.7])b(0xf0ead8,x,1,z,.12,2,.12);b(0xd83a2e,0,2.04,0,2.1,.12,1.9);b(0xf4f0e4,0,2.62,-.85,2,1.1,.08);for(const x of[-.98,.98])b(0xf4f0e4,x,2.5,0,.06,.08,1.7);b(0xd83a2e,0,3.9,-.1,2.5,.1,2.3);for(const x of[-.98,.98])for(const z of[-.8,.8])b(0xf0ead8,x,3,z,.08,1.8,.08);for(let i=0;i<5;i++)b(0xf0ead8,0,.35+i*.38,1.25-i*.1,.9,.07,.12);y(0xf4f0e4,1.2,3.2,-.9,.03,2.4);const f=b(0xf4c430,1.6,4.15,-.9,.8,.5,.02);turners.push(()=>{f.rotation.y=.18*Math.sin(time*3);});}
  else if(place==='arch'){for(const x of[-1.75,1.75]){y(0x8a663e,x,1.6,0,.13,3.2);y(0xd8c49a,x,2.9,0,.15,.12);}b(0x9a7448,0,3.15,0,4.1,.55,.12);sign(0,3.15,.08,3.6,'#7a5430','#fff2d0');const back=name&&signMesh(name,3.6,'#7a5430','#fff2d0');if(back){back.position.set(0,3.15,-.08);back.rotation.y=Math.PI;g.add(back);}}
  else if(place==='mat'&&art==='bedroll'){b(0x6a5a48,0,.05,0,1.2,.1,2.7);b(0xb8b0a0,0,.15,-1.1,.8,.12,.4);}
  else if(place==='mat'){const c=[0x2f8f8a,0x8a5aa8,0xc8674a,0x4a78b8,0x7a9a48,0xb84a78][g.id%6];b(c,0,.012,0,1.15,.024,3.1);b(0xffffff,0,.0125,1.4,1.15,.025,.05);b(0xffffff,0,.0125,-1.4,1.15,.025,.05);if(g.id%3===0){y(0xd8e4e8,1.25,.17,1.1,.075,.34);y(0x2a3a44,1.25,.37,1.1,.045,.06);}else if(g.id%3===1)b(0x9a7a5a,-1.25,.1,1.1,.4,.2,.26);}
  else if(place==='exhibit'){b(0x20283a,0,.5,0,1.5,1,1.1);b(0xd9a441,0,1.02,0,1.6,.06,1.2);add(g,G.box,lam(0xbfe8ff,{transparent:true,opacity:.2,depthWrite:false}),0,1.55,0,1.4,1,1.0);y(0xd9a441,0,1.12,0,.5,.12);add(g,G.ball,pm(0x7fc4ff),0,1.5,0,.26);sign(0,.55,.56,1.4,'#0c1018','#ffd9a0');const s=glow(0xffe2a0,2.4,.5);s.position.set(0,1.7,0);g.add(s);}
}
// What people do with their bodies: [bone, direction] in their own frame, x to their left and z forward. The rest of the skeleton keeps breathing.
const LIMB={ra:/right.?arm$/i,rf:/right.?fore.?arm$/i,la:/left.?arm$/i,lf:/left.?fore.?arm$/i,rl:/right.?up.?leg$/i,rk:/right.?leg$/i,ll:/left.?up.?leg$/i,lk:/left.?leg$/i,rh:/right.?hand$/i,lh:/left.?hand$/i,sp:/spine$/i,nk:/neck$/i};
// A dancer's hands have places to be instead: [upper arm, where the wrist goes, where the elbow points]. One hand holds the partner's, out to the side; the other is on the partner's back, or shoulder.
const CURL=[['rl',[-.04,-.5,.85]],['rk',[0,-.8,-.6]],['ll',[.04,-.4,.9]],['lk',[0,-.8,-.6]],['ra',[-.1,-.7,.7]],['rf',[.2,.75,.5]],['la',[.1,-.6,.75]],['lf',[-.2,.7,.5]]];
const GROUND=[['rl',[-.16,-.04,1]],['rk',[-.06,-.1,1]],['ll',[.14,.46,1]],['lk',[.02,-.46,.9]]];
const DO={dance:{dance:true,reach:[['la',[.56,1.34,.33],[.5,-1,-.1]],['ra',[-.24,1.2,.56],[-1,-.35,-.1]]]},follow:{dance:true,reach:[['ra',[-.56,1.38,.33],[-.5,-1,-.1]],['la',[.27,1.44,.46],[1,-.5,-.1]]]},yield:{kneel:true,b:[['rl',[-.16,-1,.12]],['rk',[-.02,-.1,-1]],['ll',[.16,-1,.12]],['lk',[.02,-.1,-1]],['ra',[-.95,.35,.05]],['rf',[.75,.7,-.15]],['la',[.95,.35,.05]],['lf',[-.75,.7,-.15]]]},sit:{sit:true,b:[['rl',[-.12,-.08,1]],['rk',[-.02,-1,.05]],['ll',[.12,-.08,1]],['lk',[.02,-1,.05]],['ra',[-.18,-.9,.35]],['rf',[.18,-.12,1]],['la',[.18,-.9,.35]],['lf',[-.18,-.12,1]]]},
  // at a laid table: well back in the chair, with both wrists on the edge of the cloth. Here the places are measured from the middle of the seat
  dine:{sit:true,back:-.03,table:true,b:[['rl',[-.12,-.08,1]],['rk',[-.02,-1,.05]],['ll',[.12,-.08,1]],['lk',[.02,-1,.05]]],reach:[['ra',[-.13,1.1,.4],[-1,-.8,-.5]],['la',[.12,1.1,.36],[1,-.8,-.5]]],hands:[['rh',[.5,-.1,1]],['lh',[-1,-.1,.7]]]},
  work:{b:[['ra',[-.22,-.85,.4]],['rf',[.2,-.12,1]],['la',[.22,-.85,.4]],['lf',[-.2,-.05,1]]]},read:{book:true,b:[['ra',[-.2,-.8,.42]],['rf',[.28,.3,1]],['la',[.2,-.8,.42]],['lf',[-.28,.3,1]]]},
  // flat on the back, under a blanket. They lie with their feet at the spot, and placeMesh() turns them over
  sleep:{lie:true,b:[['rl',[-.05,-1,.03]],['rk',[0,-1,-.02]],['ll',[.05,-1,.03]],['lk',[0,-1,-.02]],['ra',[-.3,-1,.05]],['rf',[.45,-.75,.4]],['la',[.3,-1,.05]],['lf',[-.45,-.75,.4]]]},curl:{lie:true,side:true,b:CURL},
  // the dead do not breathe, and they have gone pale. The blanket comes up to the chin
  dead:{lie:true,dead:true,b:[['rl',[-.05,-1,.03]],['rk',[0,-1,-.02]],['ll',[.05,-1,.03]],['lk',[0,-1,-.02]],['ra',[-.25,-1,.1]],['rf',[.5,-.1,.45]],['la',[.25,-1,.1]],['lf',[-.5,-.2,.5]]]},deadcurl:{lie:true,side:true,dead:true,b:CURL},
  // sitting up, with their head down on one side and the hands in the lap, and it has snowed on them
  frozen:{sit:true,dead:true,snow:true,b:[['rl',[-.28,-.08,1]],['rk',[-.08,-1,.05]],['ll',[.28,-.08,1]],['lk',[.08,-1,.05]],['sp',[0,1,.06]],['nk',[.12,.8,.5]],['ra',[-.12,-1,.16]],['rf',[.42,-.3,.9]],['la',[.12,-1,.16]],['lf',[-.42,-.3,.9]]]},
  // asleep in a chair, with their head down on the desk in front of them
  slump:{sit:true,stool:true,b:[['rl',[-.12,-.08,1]],['rk',[-.02,-1,.05]],['ll',[.12,-.08,1]],['lk',[.02,-1,.05]],['sp',[0,.55,.85]],['ra',[-.35,-.25,.9]],['rf',[.75,.1,.5]],['la',[.35,-.25,.9]],['lf',[-.75,.1,.5]]]},// in a chair, or on a box where there is none, and asleep
  nod:{sit:true,b:[['rl',[-.12,-.08,1]],['rk',[-.02,-1,.05]],['ll',[.12,-.08,1]],['lk',[.02,-1,.05]],['sp',[0,1,.22]],['nk',[.1,.45,.8]],['ra',[-.16,-1,.2]],['rf',[.3,-.5,.8]],['la',[.16,-1,.2]],['lf',[-.3,-.5,.8]]]},
  ground:{ground:true,b:GROUND.concat([['ra',[-.3,-.85,.3]],['rf',[.25,-.35,1]],['la',[.3,-.85,.3]],['lf',[-.25,-.35,1]]])},
  // the left arm goes out to the side and down, under whatever is there, and the other hand holds on to it
  pinned:{ground:true,b:GROUND.concat([['sp',[.16,1,.02]],['nk',[.05,1,.25]],['ra',[-.05,-.75,.5]],['rf',[.8,-.2,.55]],['la',[.9,-.62,.1]],['lf',[1,-.42,.05]]])},
  brace:{b:[['rl',[-.14,-1,.5]],['rk',[-.04,-1,.05]],['ll',[.16,-1,.15]],['lk',[.02,-1,-.35]],['sp',[0,1,-.12]],['ra',[-.5,-.8,-.25]],['rf',[-.2,-.6,-.5]],['la',[.5,-.8,-.25]],['lf',[.2,-.6,-.5]]]},
  doze:{ground:true,b:GROUND.concat([['sp',[.05,1,.3]],['nk',[.12,.4,.8]],['ra',[-.2,-1,.15]],['rf',[.35,-.5,.8]],['la',[.2,-1,.15]],['lf',[-.35,-.5,.8]]])},
  // the hands go from one of these to the next
  talk:{keys:[[['ra',[-.25,-1,.12]],['rf',[.35,-.1,1]],['la',[.25,-1,.12]],['lf',[-.4,-.15,1]]],[['ra',[-.42,-.85,.25]],['rf',[-.25,.45,1]],['la',[.3,-.95,.12]],['lf',[-.3,-.2,1]]],[['ra',[-.42,-.85,.3]],['rf',[-.35,.15,1]],['la',[.42,-.85,.3]],['lf',[.35,.15,1]]],
    [['ra',[-.3,-.9,.2]],['rf',[.3,.05,1]],['la',[.4,-.8,.35]],['lf',[.15,.6,.9]]],[['ra',[-.35,-.7,.55]],['rf',[-.1,.9,.6]],['la',[.25,-1,.1]],['lf',[-.45,-.1,1]]]]},
  cradle:{bundle:true,b:[['ra',[-.3,-.9,.25]],['rf',[.85,.12,.6]],['la',[.3,-.9,.25]],['lf',[-.75,.3,.65]]]},carry:{box:true,b:[['ra',[-.2,-.8,.55]],['rf',[.1,.02,1]],['la',[.2,-.8,.55]],['lf',[-.1,.02,1]]]},point:{b:[['ra',[-.3,.75,.6]],['rf',[-.1,.85,.5]]]}};
// A blanket over somebody in bed: a sheet of small squares that lies on the body, and on the mattress on both sides. y runs from the feet to the chin, and z is up.
const QUILT=new THREE.MeshLambertMaterial({color:0x7a4a50,flatShading:true,side:THREE.DoubleSide}),QUILTS=new Map();
function quilt(top,side,size){
  const key=[Math.round(top*20),side,Math.round(size*10)].join();if(QUILTS.has(key))return QUILTS.get(key);const low=side?.08:-.2,geo=new THREE.PlaneGeometry(1.36,top-low,14,16),p=geo.attributes.position,k=size/1.15;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+(top+low)/2,u=(y-low)/(top-low),c=side?.14:0,w=(side?.66:.56)*k,wide=Math.pow(Math.max(0,Math.cos(clamp((x-c)/w,-1,1)*Math.PI/2)),.45),
      end=Math.min(1,u*(side?6:14)),high=side?.55+.04*Math.sin(u*Math.PI)-.1*u:.3+.17*Math.max(0,1-Math.abs(u-.1)/.18);
    p.setXYZ(i,x,y,-.11+wide*end*high*k+.012*Math.sin(x*17+y*9));}
  geo.computeVertexNormals();QUILTS.set(key,geo);return geo;
}
// Takes the warmth out of somebody's colors. The materials are theirs alone after this.
function pale(g){g.traverse(o=>{if(!o.isMesh||!o.material)return;const cold=m=>{const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;if(c.color)c.color.multiply(new THREE.Color(.72,.84,1));if(c.emissive)c.emissive.add(new THREE.Color(.05,.07,.1));return c;};o.material=Array.isArray(o.material)?o.material.map(cold):cold(o.material);});}
function holdPose(b,doing,inner,seat){
  const D=DO[doing],m=D&&mixers.find(x=>x.g===b.g);if(!m)return;m.mixer.update(0);const fix=[];if(D.side){b.g.rotation.y=Math.PI/2;b.g.position.z=.12;}if(D.dead){m.mixer.timeScale=0;pale(b.g);}b.g.updateWorldMatrix(true,true);const W=b.g.getWorldQuaternion(new THREE.Quaternion()),up=o=>o.getWorldPosition(new THREE.Vector3());let bones=(D.b||[]).slice(),rise=0,ahead=0;
  // the seat is one height and people are many: put everybody's hips on it, whatever their legs, let short legs hang and stretch long ones forward
  if(D.sit){const T=findBone(b.g,LIMB.rl),K=T&&T.children.find(x=>x.isBone),F=K&&K.children.find(x=>x.isBone);if(F){const y0=inner.getWorldPosition(new THREE.Vector3()).y,t=up(T),k=up(K),f=up(F),thigh=t.distanceTo(k),shin=k.distanceTo(f),sole=Math.max(.04,f.y-y0),top=seat+thigh*.3;
    rise=top-(t.y-y0);ahead=Math.max(0,.4-thigh);const drop=clamp((top-thigh*.08-sole)/shin,.45,1),out=Math.sqrt(1-drop*drop);bones=D.b.map(([q,d])=>q==='rk'||q==='lk'?[q,[d[0],-drop,Math.max(.05,out)]]:[q,d]);
    if(D.back!=null)ahead=D.back-inner.worldToLocal(t.clone()).z;
    // knees together in a gown
    if((m.cloth||[]).filter(c=>c.sit()).length)bones=bones.map(([q,d])=>q==='rl'||q==='ll'?[q,[-d[0]*.4,d[1],d[2]]]:[q,d]);}}
  // on both knees: down by the length of the shins
  if(D.kneel){const T=findBone(b.g,LIMB.rl),K=T&&T.children.find(x=>x.isBone);if(K)rise=.09*b.g.scale.y-(up(K).y-inner.getWorldPosition(new THREE.Vector3()).y);}
  // on the ground: the hips as far up as they are thick
  if(D.ground){const T=findBone(b.g,LIMB.rl);if(T)rise=.12*b.g.scale.y-(up(T).y-inner.getWorldPosition(new THREE.Vector3()).y);}
  for(const[k,to,el]of D.reach||[]){const S=findBone(b.g,LIMB[k]),E=S&&S.children.find(x=>x.isBone),H=E&&E.children.find(x=>x.isBone);if(!H)continue;const s=b.g.worldToLocal(up(S)),e=b.g.worldToLocal(up(E)),h=b.g.worldToLocal(up(H)),l1=s.distanceTo(e),l2=e.distanceTo(h);
    const v=(D.table?b.g.worldToLocal(inner.localToWorld(new THREE.Vector3(to[0],to[1]-rise,to[2]-ahead))):new THREE.Vector3(...to)).sub(s),d=Math.min(v.length(),(l1+l2)*.985);v.normalize();const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),q=new THREE.Vector3(...el);q.addScaledVector(v,-q.dot(v)).normalize();const u=v.clone().multiplyScalar(c*l1).addScaledVector(q,Math.sqrt(1-c*c)*l1);
    bones.push([k,u.toArray()],[k[0]+'f',v.multiplyScalar(d).sub(u).toArray()]);}
  bones.push(...D.hands||[]);
  const aim=(k,d)=>{const bone=findBone(b.g,LIMB[k]),kid=bone&&bone.children.find(x=>x.isBone);if(!kid)return null;const a=kid.getWorldPosition(new THREE.Vector3()).sub(bone.getWorldPosition(new THREE.Vector3())).normalize(),t=new THREE.Vector3(...d).normalize().applyQuaternion(W),r=new THREE.Quaternion().setFromUnitVectors(a,t),p=bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.premultiply(p.clone().invert().multiply(r).multiply(p));bone.updateWorldMatrix(false,true);return[bone,bone.quaternion.clone()];};
  for(const[k,d]of bones){const r=aim(k,d);if(r)fix.push(r);}
  // every set of places for the arms is worked out once, and then the arms go round them at a pace of their own
  const turns=(D.keys||[]).map(set=>set.map(([k,d])=>aim(k,d)).filter(Boolean)),from=Math.random()*40;let said=0;
  if(turns.length)turns[0].forEach(([o,r])=>fix.push([o,r.clone()]));
  const gesture=dt=>{said+=dt;const t=(from+said)/1.5,n=Math.floor(t),at=i=>turns[(i*7+(i>>2))%turns.length],a=at(n),z=at(n+1),e=ease(clamp((t-n)*1.9,0,1));fix.forEach((f,i)=>{if(a[i]&&z[i])f[1].copy(a[i][1]).slerp(z[i][1],e);});};
  b.g.position.y+=rise;b.g.position.z+=ahead;if(D.box){const o=add(inner,G.box,pm(0x7a6a54),0,1.32,.62,.62,.5,.5);o.rotation.y=.06;}
  if(D.bundle){const o=add(inner,G.ball,pm(0x6e5a52),.02,1.3,.3,.25,.13,.14);o.rotation.z=.25;add(inner,G.ball,pm(0x8a766a),.2,1.38,.31,.12,.11,.12);}
  if(D.snow){b.g.updateWorldMatrix(true,true);const snow=pm(0xe4edf4),lay=(k,l)=>{const o=findBone(b.g,LIMB[k]),p=o&&inner.worldToLocal(up(o));if(p)for(const[x,y,z,w,h,d]of l)add(inner,G.ball,snow,p.x+x,p.y+y,p.z+z,w,h,d);};
    lay('ra',[[.05,.065,0,.085,.03,.09],[-.01,.05,.02,.055,.025,.07],[.11,.085,-.02,.05,.025,.07]]);lay('la',[[-.05,.065,0,.085,.03,.09],[.01,.05,.02,.055,.025,.07],[-.11,.085,-.02,.05,.025,.07]]);lay('rk',[[0,.085,-.05,.06,.025,.09]]);lay('lk',[[0,.085,-.05,.06,.025,.09]]);
    const hat=b.g.getObjectByName('hat'),r=hat&&hat.userData.r;if(r){add(hat,G.ball,snow,0,r*.93,0,r*.8,r*.16,r*.88);add(hat,G.cyl,snow,0,r*.07,0,r*1.3,r*.06,r*1.38);}}
  if(D.stool)add(inner,G.box,pm(0x5a4636),0,.3,-.02,.6,.52,.55);
  if(D.book){const at=['rf','lf'].map(k=>{const E=findBone(b.g,LIMB[k]),H=E&&E.children.find(x=>x.isBone);return H&&inner.worldToLocal(up(H));});if(at[0]&&at[1]){const o=new THREE.Group();o.position.copy(at[0]).add(at[1]).multiplyScalar(.5);o.position.y+=.08;o.position.z+=.12;o.rotation.x=-.75;inner.add(o);
    for(const s of[-1,1]){const h=new THREE.Group();h.rotation.z=s*.16;o.add(h);add(h,G.box,pm(0x8c3a2a),s*.13,0,0,.27,.02,.36);add(h,G.box,pm(0xf0ece0),s*.125,.02,0,.24,.03,.32);}}}
  if(D.lie){const S=findBone(b.g,LIMB.la),top=(S?S.getWorldPosition(new THREE.Vector3()).applyMatrix4(inner.matrixWorld.clone().invert()).y:1.4)-(D.dead?.02:.3);inner.add(new THREE.Mesh(quilt(top,!!D.side,b.g.scale.x),QUILT));}
  const rig=D.dance&&danceRig(b.g);if(rig){m.slow=3;inner.userData.rig=rig;}const was=m.after;// legs first when they sit, so that the clothes fall over them as they are
  m.after=dt=>{if(turns.length)gesture(dt);if(D.sit)for(const[o,r]of fix)o.quaternion.copy(r);if(was)was(dt);for(const[o,r]of fix)o.quaternion.copy(r);if(rig)rig.keep();};
}
/* The waltz. Where a dancer's body is depends only on the time, so where each foot has to land can be worked out ahead: on the spot the
   body will be over halfway through the time it stands on that foot. A foot stays where it landed until it is its turn again, and the leg
   is bent to reach it. The two partners step at the same moment with opposite feet. The rest is sway: the hips settle over the foot that
   carries the weight, the couple leans into every bar and out of it again, and the heads stay a little behind. Partners face each other,
   so one leans left when the other leans right, and their hands stay together. */
const BEAT=.64,waltz=t=>t+.32*(3*BEAT/TAU)*Math.sin(TAU*t/(3*BEAT));
function danceRig(root){
  root.updateWorldMatrix(true,true);const inv=root.parent.matrixWorld.clone().invert(),M=new THREE.Matrix4(),sc=new THREE.Vector3(),legs=[];
  const at=o=>{const p=new THREE.Vector3(),q=new THREE.Quaternion();M.multiplyMatrices(inv,o.matrixWorld).decompose(p,q,sc);return{o,p,q};};
  for(const[k,side]of[['ll',1],['rl',-1]]){const T=findBone(root,LIMB[k]),K=T&&T.children.find(x=>x.isBone),F=K&&K.children.find(x=>x.isBone);if(!F)return null;const h=at(T),n=at(K),f=at(F);
    legs.push({side,at:h.p.clone(),T,K,F,h,n,f,up:at(T.parent).q.invert(),l1:h.p.distanceTo(n.p),l2:n.p.distanceTo(f.p),d1:n.p.clone().sub(h.p).normalize(),d2:f.p.clone().sub(n.p).normalize()});}
  const hips=legs[0].T.parent,hp=hips.position.clone(),hq=hips.quaternion.clone(),y0=root.position.y,wide=Math.min(.16,Math.max(.09,Math.abs(legs[0].h.p.x-legs[1].h.p.x)/2)),UP=new THREE.Vector3(0,1,0);
  const P1=new THREE.Vector3(),v=new THREE.Vector3(),knee=new THREE.Vector3(),pole=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),qf=new THREE.Quaternion(),qt=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0);
  // the back, the neck and the head keep breathing, and sway on top of that
  const back=[],P0=new THREE.Vector3(),inP=new THREE.Matrix3(),hipAt=at(hips),hipUp=at(hips.parent).q.invert(),hipNow=hq.clone(),hipPos=hp.clone(),Rh=new THREE.Quaternion(),E1=new THREE.Euler();
  inP.setFromMatrix4(M.multiplyMatrices(inv,hips.parent.matrixWorld)).invert();
  for(const[re,k]of[[/spine$/i,.3],[/spine0?1$/i,.35],[/spine0?2$/i,.35],[/neck$/i,-.35],[/head$/i,-.35]]){const o=findBone(root,re);if(o)back.push({o,k,up:at(o.parent).q,rest:o.quaternion.clone(),set:new THREE.Quaternion(9,9,9,9),d:new THREE.Quaternion(),head:k<0});}
  const keep=()=>{hips.position.copy(hipPos);hips.quaternion.copy(hipNow);for(const b of back){if(!b.o.quaternion.equals(b.set))b.rest.copy(b.o.quaternion);b.o.quaternion.copy(b.d).multiply(b.rest);b.set.copy(b.o.quaternion);}for(const l of legs)for(const[o,r]of[[l.T,l.rt],[l.K,l.rk],[l.F,l.rf]])if(r)o.quaternion.copy(r);};
  // path(t): [x, z, the way they face] at that time. lead: 0 or 1, which foot goes first. much: how freely this couple moves
  const pose=(path,t,lead,much=1)=>{const way=lead?1:-1,bar=TAU*t/(3*BEAT),over=way*Math.cos(Math.PI*(t/BEAT-.5)),lean=way*(Math.sin(bar/2+.5)+.25*Math.sin(bar))*much,turn=Math.sin(bar/2-.4)*much;
    P0.set(over*.034*much,0,0).applyMatrix3(inP);hipPos.copy(hp).add(P0);Rh.setFromEuler(E1.set(0,turn*.07,over*.05*much));hipNow.copy(hipUp).multiply(Rh).multiply(hipAt.q);
    for(const b of back){const late=b.head?way*Math.sin(bar/2+.05)*much:0;q1.setFromEuler(b.head?E1.set(-.05-.03*Math.sin(bar+.8),.16+.05*turn,-late*.05):E1.set(-.02,turn*.05,-lean*.17*b.k-over*.02));b.d.copy(b.up).invert().multiply(q1).multiply(b.up);}
    for(const l of legs)l.at.copy(l.h.p).sub(hipAt.p).applyQuaternion(Rh).add(hipAt.p).add(P1.set(over*.034*much,0,0));const n=Math.floor(t/BEAT),u=t/BEAT-n,here=path(t),cs=Math.cos(here[2]),sn=Math.sin(here[2]);
    const land=(l,k)=>{const p=path((k+1.5)*BEAT),c=Math.cos(p[2]),s=Math.sin(p[2]);return[p[0]+c*wide*l.side,p[1]-s*wide*l.side,p[2]];};
    let low=1e9;for(const l of legs){const moves=(n+lead+(l.side>0?0:1))%2===0,a=land(l,moves?n-2:n-1),e=moves?ease(clamp((u-.08)/.8,0,1)):0,b=moves?land(l,n):a,x=a[0]+(b[0]-a[0])*e-here[0],z=a[1]+(b[1]-a[1])*e-here[1];
      const up=moves?Math.sin(Math.PI*e):0;l.tx=x*cs-z*sn;l.tz=x*sn+z*cs;l.ty=l.f.p.y+up*.075;l.yaw=a[2]+(b[2]-a[2])*e-here[2];l.pitch=up*.38;
      const g=Math.hypot(l.tx-l.at.x,l.tz-l.at.z),r=(l.l1+l.l2)*.988;low=Math.min(low,l.ty+Math.sqrt(Math.max(.01,r*r-g*g))-l.at.y);}
    const dy=Math.max(-.22,Math.min(low,-.012))-.024*(1+Math.cos(bar-.5))*much;root.position.y=y0+dy;
    for(const l of legs){v.set(l.tx,l.ty-dy,l.tz).sub(l.at);const d=clamp(v.length(),Math.abs(l.l1-l.l2)+.01,(l.l1+l.l2)*.999);v.normalize();
      const c=clamp((l.l1*l.l1+d*d-l.l2*l.l2)/(2*l.l1*d),-1,1),y=l.yaw*.5;pole.set(Math.sin(y),0,Math.cos(y));pole.addScaledVector(v,-pole.dot(v)).normalize();
      knee.copy(v).multiplyScalar(c*l.l1).addScaledVector(pole,Math.sqrt(1-c*c)*l.l1);q1.setFromUnitVectors(l.d1,pole.copy(knee).normalize()).multiply(l.h.q);
      v.multiplyScalar(d).sub(knee).normalize();q2.setFromUnitVectors(l.d2,v).multiply(l.n.q);qf.setFromAxisAngle(UP,l.yaw).multiply(qt.setFromAxisAngle(X,l.pitch)).multiply(l.f.q);
      l.rt=(l.rt||new THREE.Quaternion()).copy(l.up).multiply(qt.copy(Rh).invert()).multiply(q1);l.rk=(l.rk||new THREE.Quaternion()).copy(q1.invert()).multiply(q2);l.rf=(l.rf||new THREE.Quaternion()).copy(q2.invert()).multiply(qf);}
    keep();};
  return{pose,keep};
}
// A place made of many little boxes is drawn as one shape with its colours painted on, which is much quicker when a room is full of them. shine is the colour of
// what glows by itself, whatever the light. Only a colour is painted on: a part with a picture, or that can be seen through, stays as it is.
const BAKED={},BAKE=['bunks','bars','banner','target','board','fuel','drill','window','ropes','stands','burrow','barrier','helm','bow','drive','glass','station','pods','towel','parasol','palm','surfboards','fastfood','foodtable','bins','divider','shelves','chandelier','rail','queue','shop','carpet','flags','cones','racks','ringmat','bench','press',...PT_DATA.THINGS];
const paintM=side=>{const m=lam(0xffffff,{vertexColors:true,side});m.customProgramCacheKey=()=>'paint';m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 shine;varying vec3 vShine;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvShine=shine;');
  s.fragmentShader='varying vec3 vShine;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vShine;');};return m;};
const PAINT=[THREE.FrontSide,THREE.BackSide,THREE.DoubleSide].map(paintM),NIGHT=new THREE.Color(0);
function bake(g,key){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=[[],[],[]];let look=key;
  // whatever modelOr put there stays apart, since its simple shapes go when the model has loaded
  const walk=o=>{if(o.userData.own)return;const m=o.material;if(o.isMesh&&!o.isSkinnedMesh&&m&&!m.map&&!m.transparent&&m.fog&&(m.isMeshLambertMaterial||m.isMeshBasicMaterial)){const c=m.isMeshBasicMaterial?[NIGHT,m.color]:[m.color,m.emissive];by[m.side].push([o,c]);look+=','+c[0].getHex()+'.'+c[1].getHex();}o.children.forEach(walk);};g.children.forEach(walk);
  const shapes=BAKED[look]||(BAKED[look]=by.map(list=>{if(!list.length)return null;
    const parts=list.map(([o])=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld))),n=parts.reduce((n,q)=>n+q.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Uint8Array(n*3),S=new Uint8Array(n*3);let at=0;
    parts.forEach((q,i)=>{P.set(q.attributes.position.array,at);N.set(q.attributes.normal.array,at);const[c,e]=list[i][1].map(c=>c.toArray().map(v=>Math.round(v*255)));const own=list[i][0].material.vertexColors&&q.attributes.color;if(own)own.array.forEach((v,j)=>{C[at+j]=Math.round(v*255);});for(const end=at+q.attributes.position.array.length;at<end;at+=3){if(!own)C.set(c,at);S.set(e,at);}});
    const b=new THREE.BufferGeometry();for(const[name,a,whole]of[['position',P],['normal',N],['color',C,true],['shine',S,true]])b.setAttribute(name,new THREE.BufferAttribute(a,3,!!whole));return b;}));
  for(const l of by)for(const[o]of l)o.parent.remove(o);shapes.forEach((b,i)=>{if(b)g.add(new THREE.Mesh(b,PAINT[i]));});
}
// Several of one model on a tile, such as the chairs round a table, become one shape as well, once the model has loaded. JOIN names the objects and which
// of their models; each stands the same way on every tile. The shapes leave the memory with the model (freeProps).
const JOIN={crates:'crate',cafe:'cafechair',foodtable:'cafechair',banquet:'galachair'},JOINED={};
function join(g,place){
  const kind=JOIN[place],all=g.children.filter(h=>h.userData.own===kind);
  const put=()=>{
    if(!PROP_MODEL[kind])return;g.updateMatrixWorld(true);
    const inv=g.matrixWorld.clone().invert(),sets=JOINED[place]||(JOINED[place]=new Map()),lists=all.map(h=>{const l=[];h.traverse(o=>{if(o.isMesh)l.push(o);});return l;});
    lists[0].forEach((first,i)=>{let geo=sets.get(first.geometry);
      if(!geo){geo=new THREE.BufferGeometry();const parts=lists.map(l=>l[i].geometry.clone().applyMatrix4(inv.clone().multiply(l[i].matrixWorld))),n=parts[0].attributes.position.count,ids=[];
        for(const name in parts[0].attributes){const a=parts[0].attributes[name],all=new Float32Array(a.array.length*parts.length);parts.forEach((p,j)=>all.set(p.attributes[name].array,j*a.array.length));geo.setAttribute(name,new THREE.BufferAttribute(all,a.itemSize));}
        parts.forEach((p,j)=>{for(const k of p.index.array)ids.push(k+j*n);});geo.setIndex(ids);sets.set(first.geometry,geo);}
      g.add(still(new THREE.Mesh(geo,first.material)));});
    for(const h of all)g.remove(h);
  };
  if(PROP_MODEL[kind])put();else wantProp(kind).then(put);
}
function freeJoined(kind){for(const place in JOIN)if(JOIN[place]===kind&&JOINED[place]){for(const geo of JOINED[place].values())geo.dispose();delete JOINED[place];}}
function placeMesh(c,p){
  const set=new THREE.Group(),d=p.dir==null?2:p.dir&3,dir=facing(d);set.rotation.y=dir;c.add(set);
  // a rail that backs onto an open edge is the railing that openEdges() puts there: no second one, and the people stand up to it
  const bx=placeK%map.W-DX[d],bz=(placeK/map.W|0)-DZ[d];if(p.place==='rail'&&placeK>=0&&bx>=0&&bz>=0&&bx<map.W&&bz<map.H&&map.open[bz*map.W+bx])set.translateZ(-.28);
  else furnish(set,p.place,p.type==='person'?(PT_DATA.SIGNED.includes(p.place)?p.sign||'':''):p.sign||p.name,p.art);
  // a chair at the controls turns with whoever sits in it, or its back would hide them
  if(p.type==='person'&&p.place==='helm')set.children.filter(h=>h.userData.own==='pilotseat').reverse().slice(0,1+p.with.length).forEach((h,i)=>{h.rotation.y=SPOTS.helm[i][2]*Math.PI/180;});
  if(BAKE.includes(p.place))bake(set,p.place+(THINGS[p.place]?[viewSet,p.art,map&&map.data&&map.data.height,windowBehind].join():viewSet==='kestrel'||viewSet==='wren'?viewSet:'')+(p.art&&!THINGS[p.place]?','+p.art:'')+(p.place==='foodtable'&&placeK>=0?topAt(placeK%map.W,placeK/map.W|0):p.place==='chandelier'?map.data&&map.data.height||'':''));if(JOIN[p.place])join(set,p.place);if(p.type!=='person'||KIT&&!KIT.near.has(placeK))return;
  const spots=PT_DATA.ARCADES[p.place]?arcadeSpots(p.place,p.art):SPOTS[p.place]||SPOTS.talk,redo=[],again=[],crowd=[];if(p.place==='dance'){
    // each couple turns on the spot, and two couples also go round each other. That round is one clock for the whole tile (c.id, and never n, which
    // is each couple's own), or one couple would catch the other up. The circle is wide enough for two ball gowns, .97 from the hips to the hem.
    const two=p.with.length>1,off=(c.id*2.4)%TAU;const path=i=>t=>{const j=i>>1,k=waltz(t),n=c.id*3+j*5,o=k*(.26+.02*(c.id%4))+off+j*Math.PI,a=-k*(.7+.05*(n%5))+.28*Math.sin(k*.35+n)+off+(i%2)*Math.PI,r=two?1.5:.35;return[Math.cos(o)*r+Math.sin(a)*.36,Math.sin(o)*r+Math.cos(a)*.36,a+Math.PI];},ways=[0,1,2,3].map(path);
    turners.push(()=>{for(let i=0;i<crowd.length;i++){const g=crowd[i],n=c.id*3+(i>>1)*5,t=time+100+(c.id%7)*BEAT*3+(c.id%3)*.05,p=ways[i](t);g.position.set(p[0],0,p[1]);g.rotation.y=p[2];if(g.visible&&g.userData.rig)g.userData.rig.pose(ways[i],t,i%2,.85+(n%4)*.12);}});}
  if(p.place==='spar'){let t=0,n=0;turners.push(dt=>{t-=dt;const off=Math.sin(time*.35)*.9;crowd.forEach((g,i)=>{const s=i?-1:1,a=off;g.position.x=Math.sin(a)*.85*s;g.position.z=Math.cos(a)*.85*s;g.rotation.y=a+(i?0:Math.PI);});if(t>0)return;t=1.25+.5*R();const f=crowd[n++%2];if(f&&f.userData.pose&&f.visible)f.userData.pose(R()<.3?'attack_kick':'attack_punch');});}
  // people far away or behind the crew are neither drawn nor moved, so that a busy floor stays quick on a phone
  if(p.place==='beachvolley'){turners.push(BEACHBALL.rally(set,crowd));set.userData.moves=true;}
  turners.push(()=>{const x=c.position.x-wCam.position.x,z=c.position.z-wCam.position.z,far=c.userData.out||Math.hypot(x,z)>46||-Math.sin(pos.yaw)*x-Math.cos(pos.yaw)*z<-6;for(const g of crowd)g.visible=!far;
    if(!far&&p.place==='dance'&&x*x+z*z>800)for(const g of crowd.slice(2))g.visible=false;});
  [p,...p.with].slice(0,spots.length).forEach((who,i)=>{if(!who)return;let[x,z,a,usual,up]=spots[i];if(!i&&p.place==='shop'&&p.art==='accounts')up=.3;const doing=PT_DATA.DOING[who.doing]&&!(who.doing==='sit'&&usual==='dine')?who.doing:usual,g=unlessHidden(new THREE.Group()),rest=a*Math.PI/180;g.userData.moves=true;g.position.set(x,up||0,z);g.rotation.y=rest;if(DO[doing]&&DO[doing].lie){g.rotation.x=-Math.PI/2;if(p.place==='mat'){g.position.z=1.15;up=.1;g.position.y=up;}}set.add(g);crowd.push(g);
    const as=()=>personLook(who,{calm:true});
    const put=()=>{if(c.userData.out)return;g.clear();const b=buildHero(doing==='spar'?Object.assign(as(),{bare:true}):as());b.g.scale.setScalar(1.15*(as().size||1));g.add(b.g);g.userData.pose=b.pose;g.userData.b=b;if(VIEWS[viewSet].shore)brighten(b.g,as().race);if(b.pose)b.pose(doing==='spar'?'ready_fists':'wait');g.position.y=up||0;g.userData.anim=()=>{const on=doAnim(b,p,who,c.id+i);if(on)g.position.y=clamp(+who.raise||0,0,4);return on;};if(!g.userData.anim())holdPose(b,doing,g,up==null?.66:.56);};put();
    // right after the page opens, the packs of some origins may not have been read yet
    const w=as(),late=!w.foe&&MODEL_PACK[w.race]&&!PACKS[MODEL_PACK[w.race]],ld=late?loadingPacks.then(()=>needChar(as())||true):needNear(c,as);if(ld)ld.then(ok=>{if(ok&&c.parent)put();});again[i]=put;leaves(c,g,as,put);if(castOf(who.who))redo.push(put);
    // someone on their feet looks up when the crew comes close
    if(p.place!=='beachvolley'&&p.place!=='towel'&&(doing==='stand'||doing==='work'&&!i)){const turn=x=>((x+Math.PI)%TAU+TAU)%TAU-Math.PI,v=new THREE.Vector3();turners.push(dt=>{if(i||!c.parent||!g.visible||animOf(p,who))return;g.getWorldPosition(v);const dx=wCam.position.x-v.x,dz=wCam.position.z-v.z;
      let off=dx*dx+dz*dz<36?turn(Math.atan2(dx,dz)-dir-c.rotation.y-rest):0;if(doing==='work')off=clamp(off,-.6,.6);g.rotation.y+=turn(rest+off-g.rotation.y)*Math.min(1,dt*4);});}});
  c.userData.reanim=()=>crowd.forEach((g,i)=>{if(!g.userData.anim)return;if(!g.userData.anim())again[i]();});
  if(redo.length)c.userData.recast=()=>redo.forEach(f=>f());
}
// Furniture models leave the memory once neither this floor nor the one before has them. They come back from the browser's own store, without a download.
let propsHere=new Set(),propsBefore=new Set(),floorOf=null,builtMap=null;
function freeProps(){
  for(const k in PROP_MODEL){if(PROP_TYPES.includes(k)||propsHere.has(k)||propsBefore.has(k))continue;
    PROP_MODEL[k].traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();const m=o.material;for(const t in m)if(m[t]&&m[t].isTexture)m[t].dispose();m.dispose();});delete PROP_MODEL[k];delete propJobs[k];freeJoined(k);}
  if(!Object.keys(PT_DATA.ARCADES).some(k=>propsHere.has(k)||propsBefore.has(k)))freeArcade();
}
// What shines on a model is drawn by the game: the candle flames of the banquet table, and what is on the screens of the control desk.
const PROP_LIT={
  galatable(h){for(const[x,y]of[[-.125,1.69],[0,1.75],[.125,1.69]])add(h,G.ball,pm(0xffc860,'bas'),x,y,0,.022,.05,.022);},
  controldesk(h){for(const[x,yy,z,w,t,c,l]of[[-1.285,1.29,-.228,.72,.06,0x1c5a78,0x7fe4ff],[0,1.33,-.246,.8,0,0x1c5a78,0x7fe4ff],[1.285,1.29,-.228,.72,-.06,0x6a4312,0xffc870]]){
    const s=new THREE.Group();s.position.set(x,yy,z-.87);s.rotation.set(-.29,t,0,'YXZ');h.add(s);add(s,G.box,pm(c,'bas'),0,0,0,w,.3,.01);
    for(let i=0;i<4;i++)add(s,G.box,pm(l,'bas'),-w*.1+(i%2)*.05,-.1+i*.066,.01,w*(.75-.13*((i*3+(x>0?1:0))%4)),.022,.006);}}
};
// Shows an object's model, or draw() until it has loaded. The scale is optional.
function modelOr(parent,kind,draw,sx=1,sy=sx,sz=sx){
  propsHere.add(kind);const h=new THREE.Group();h.userData.own=kind;parent.add(h);const put=()=>{h.clear();const m=PROP_MODEL[kind].clone(true);m.scale.set(sx,sy,sz);if(PROP_AT[kind])m.position.set(...PROP_AT[kind]);h.add(m);if(h.userData.tint!=null)tint(h,h.userData.tint);if(h.userData.art)dressArcade(h,h.userData.art,kind);if(kind==='drillframe'){const o=m.clone(true);m.rotation.y=Math.PI/4;o.rotation.y=-Math.PI/4;h.add(o);}if(PROP_LIT[kind]){PROP_LIT[kind](h);bake(h,kind);}h.children.forEach(settle);};
  if(PROP_MODEL[kind]){put();return h;}draw(h);wantProp(kind).then(()=>{if(PROP_MODEL[kind])put();});return h;
}
// Colours a model that modelOr shows, now or once it has loaded: what is white in its picture takes the colour and shines in it.
const TINTED=new WeakMap();
function tint(h,c){
  h.userData.tint=c;h.traverse(o=>{if(!o.isMesh||!o.material.map)return;const was=o.material;let by=TINTED.get(was);if(!by)TINTED.set(was,by={});
    const m=by[c]||(by[c]=was.clone());if(!m.userData.tinted){m.color.setHex(c);m.emissive.setHex(c);m.emissiveIntensity=1.1;m.userData.tinted=true;}TINTED.set(m,by);o.material=m;});return h;
}
// The way an object on tile k faces: away from a wall and towards open floor, or else south.
function propFacing(k){
  const W=map.W,x=k%W,z=k/W|0,at=i=>{const a=x+DX[i],b=z+DZ[i];return a<0||b<0||a>=W||b>=map.H?1:map.g[b][a];},open=i=>at(i)===0&&!map.props.has((z+DZ[i])*W+x+DX[i]);
  const i=[2,1,3,0].find(i=>open(i)&&at((i+2)%4)===1)??[2,1,3,0].find(open)??2;return facing(i);
}
// What a door is drawn as comes from the floor's legend: "look": "cell" is a barred prison door, and without it a door is a plain steel one.
const doorLook=p=>(((map&&map.data||{}).legend||{})[p.letter]||{}).look||'',doorShut=p=>p.locked&&!(p.flag&&run&&run.flags[p.flag]),CELL_LAMP={x:.875,y:1.69,z:[.14,-.14]};
function propMesh(p){
  const c=new THREE.Group();
  if(p.type==='crate')modelOr(c,'crate',c=>{add(c,G.box,steelM,0,.5,0,1.5,1,1.2);add(c,G.box,bas(0x4fe0ff),0,.5,.61,1.1,.1,.02);add(c,G.box,darkM,0,1.02,0,1.56,.06,1.26);});
  else if(p.type==='med'){modelOr(c,'med',c=>{add(c,G.box,lam(0xd8e4e8),0,1,0,1.6,2,1);for(const z of[.51,-.51]){add(c,G.box,bas(0x5fe08a),0,1.3,z,.7,.2,.02);add(c,G.box,bas(0x5fe08a),0,1.3,z,.2,.7,.02);}});const s=glow(0x5fe08a,5,.5);s.position.y=1.3;c.add(s);}
  else if(p.type==='term'||p.type==='terminal'){modelOr(c,'terminal',c=>{add(c,G.box,darkM,0,.6,0,1.8,1.2,.9);add(c,G.box,bas(0xffb03a,{transparent:true,opacity:.75}),0,1.9,0,1.5,1,.04);});const s=glow(0xffb03a,5,.5);s.position.y=1.8;c.add(s);}
  else if(p.type==='door'&&doorLook(p)==='cell'){
    modelOr(c,'celldoor',c=>{for(let i=0;i<11;i++)add(c,G.cyl,steelM,-1.6+i*.32,1.58,0,.045,3.1,.045);for(const y of[.2,1.4,3.05])add(c,G.box,darkM,0,y,0,3.6,y<1?.4:.18,.16);});
    // a lamp on the lock, on both sides: red while it is locked
    const col=bas(doorShut(p)?0xff4a3a:0x4fe0ff);for(const z of CELL_LAMP.z)add(c,G.box,col,CELL_LAMP.x,CELL_LAMP.y,z,.12,.06,.02);}
  else if(p.type==='door'){const col=bas(doorShut(p)?0xff4a3a:0x4fe0ff);add(c,G.box,darkM,0,1.6,0,3.6,3.2,.24);add(c,G.box,steelM,0,1.6,0,.08,3.2,.28);add(c,G.box,col,0,1.7,.13,2.4,.14,.02);add(c,G.box,col,0,1.7,-.13,2.4,.14,.02);bake(c,'door');}
  else if(p.type==='lift'){add(c,G.box,darkM,0,.06,0,2.8,.12,2.8);add(c,G.box,steelM,-1.3,1.4,0,.2,2.8,.2);add(c,G.box,steelM,1.3,1.4,0,.2,2.8,.2);add(c,G.box,steelM,0,2.8,0,2.8,.2,.2);const s=glow(0xb07aff,5,.7);s.position.y=1.2;c.add(s);}
  else if(p.type==='scenery'||p.type==='person'&&p.place)placeMesh(c,p);
  else if(p.type==='sci'||p.type==='person'){
    // A person can be drawn as one of the bundled character models: race, gender and figure (look 1 to 4) in the floor legend.
    // Or as one of the story's characters: who. That is looked up each time, since a story can change a character's look.
    const whoNow=()=>personLook(castOf(p.who)||MODEL_PACK[p.race]?p:{gender:'f',figure:3},{calm:true}),doing=PT_DATA.DOING[p.doing]&&DO[p.doing]&&!DO[p.doing].lie&&!DO[p.doing].stool?p.doing:'',low=doing&&(DO[doing].sit||DO[doing].ground),here=placeK;
    let who=whoNow();const put=()=>{if(c.userData.out)return;c.clear();const b=buildHero(who);c.add(b.g);b.g.scale.setScalar(1.15*(who.size||1));if(b.pose)b.pose('wait');
      c.userData.still=doAnim(b,p,p,c.id);b.g.position.y=c.userData.still?clamp(+p.raise||0,0,4):0;if(c.userData.still)c.rotation.y=facing(p.dir==null?2:p.dir);
      // what they do with their hands. Whoever sits stays facing one way, on a box unless it is the floor
      else if(doing){if(low){c.userData.still=true;c.rotation.y=p.dir==null?propFacing(here):facing(p.dir);}c.updateWorldMatrix(true,true);holdPose(b,doing,c,.5);if(DO[doing].sit)add(c,G.box,pm(0x6a5038),0,.24,-.06,.66,.48,.6);}};put();c.userData.reanim=put;
    needNear(c,whoNow).then(ok=>{if(ok&&c.parent)put();});leaves(c,c,whoNow,put);c.userData.face=true;
    c.userData.recast=()=>{who=whoNow();put();};}
  return c;
}
let floorShips=[];
const wantShip=k=>{shipUsed[k]=placeNo;return objectLoader().then(()=>getShip&&getShip(k)).catch(()=>{});};
/* Other ships around a port: two moored just outside the walls by the crew's own ship, and a few on their way in or out overhead.
   "traffic": false on a floor turns them off. They are drawn without fog, so that they show against the sky. */
/* "adrift" on a floor: a dead ship outside, with no lights, that hardly moves. {"model": "corvette", "at": [44, 9], "up": 6, "size": 5, "turn": 70, "roll": 35}
   at: tiles, and they can be outside the map. up: how high its middle is, in units. size: against the usual. turn and roll: degrees. */
function shipAdrift(){
  const a=map.data&&!site&&map.data.adrift;if(!a||!PT_DATA.SHIPS[a.model]||!Array.isArray(a.at))return;const G0=floorG,n=(v,d)=>Number.isFinite(+v)?+v:d,h=new THREE.Group(),q=n(a.roll,30)*Math.PI/180;h.userData.moves=true;h.position.set(n(a.at[0],0)*CELL,n(a.up,6),n(a.at[1],0)*CELL);h.rotation.set(q,n(a.turn,60)*Math.PI/180,0);G0.add(h);
  wantShip(a.model).then(()=>{if(floorG!==G0||!SHIP_MODEL[a.model])return;const m=SHIP_MODEL[a.model].clone(true);m.traverse(o=>{if(!o.isMesh)return;
    // the pictures on a ship are of lit windows, so she is drawn without them
    const dead=()=>new THREE.MeshLambertMaterial({color:0x6c7a8c,emissive:0x141a24,fog:false});o.material=Array.isArray(o.material)?o.material.map(dead):dead(o.material);});m.scale.multiplyScalar(n(a.size,4));h.add(m);});
  turners.push(()=>{h.rotation.x=q+Math.sin(time*.07)*.03;});
}
function shipTraffic(){
  const f=map.data;if(!f||f.traffic===false||site)return;const G0=floorG,home='raider-'+({mercury:'mercurian',venus:'venusian',earth:'terran',mars:'martian',jupiter:'jovian',uranus:'uranian',neptune:'neptunian'}[VIEWS[viewSet].home||viewSet]||'saturnian'),W=(map.W-1)*CELL,H=(map.H-1)*CELL,wet=viewSet==='neptune';
  const all=wet?[home,'corvette',home]:[home,'corvette','raider-jovian','raider-venusian',home,'raider-uranian'];let dockZ=H*.4;for(const p of map.props.values())if(p.type==='ship')dockZ=p.cells[0][1]*CELL;
  const put=(kind,size,fn)=>{const h=new THREE.Group();h.visible=false;h.userData.moves=true;G0.add(h);wantShip(kind).then(()=>{if(floorG!==G0||!SHIP_MODEL[kind])return;const m=SHIP_MODEL[kind].clone(true);m.traverse(o=>{if(o.isMesh){const c=x=>{const y=x.clone();y.fog=false;if(y.emissiveMap)y.emissiveIntensity=.95;return y;};o.material=Array.isArray(o.material)?o.material.map(c):c(o.material);}});m.scale.multiplyScalar(size);h.add(m);
    for(const z of[-.5,.5]){const s=glow(wet?0x7ffcff:0x8fd8ff,size*1.5,.8);s.material.fog=false;s.position.set(-4*size,1.4*size,z*size);h.add(s);}h.visible=true;});turners.push(dt=>{if(h.visible)fn(h,dt);});};
  [[-15,dockZ-9,3.5,1.5,1.2],[-30,dockZ+16,7,2.3,-1.25]].forEach(([x,z,y,size,a],i)=>put(all[i],size,h=>{h.position.set(x,y+Math.sin(time*.5+i*2)*.35,z);h.rotation.y=a+Math.sin(time*.2+i)*.03;}));
  all.slice(1).forEach((k,i)=>{const far=26+i*17,y=15+i*7.5,way=i%2?-1:1,sp=(wet?3:6.5)+i*1.8,L=240,side=i%4<2,start=i*97;put(k,1.7+i*.35,h=>{const u=((time*sp+start)%L)-L/2;if(side)h.position.set(W/2+u*way,y,i%3?-far:H+far);else h.position.set(i%3?W+far:-far,y,H/2+u*way);h.rotation.set(0,side?(way>0?0:Math.PI):(way>0?-Math.PI/2:Math.PI/2),0);});});
}
// Tiles with neither floor nor wall: a drop to the clouds, the water or the stars, with a railing where the floor ends
function openEdges(W,H,open,slim){
  const o=lookOut(),far=!!(o.sky||o.below),c=new THREE.Color(/^#[0-9a-f]{6}$/i.test(o.below||'')?o.below:VIEWS[skyNow(viewSet)].below||'#050915');const sea=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),bas(c.getHex()));if(far)sea.material.fog=false;sea.rotation.x=-Math.PI/2;sea.position.set(W/2*CELL,-.12,H/2*CELL);floorG.add(sea);
  const out=new Map([...windowsHere().map(w=>[w.c*W+w.a,w.d]),...slim]), // what is under a window starts a little behind the wall
    ks=[];open.forEach((v,k)=>{if(v||slim.has(k))ks.push(k);});const im=new THREE.InstancedMesh(G.box,bas(c.getHex(),{fog:!far}),ks.length),d=new THREE.Object3D();ks.forEach((k,i)=>{const o=out.get(k),s=o==null?0:.1;d.position.set(k%W*CELL+(s&&DX[o]*s),-.03,(k/W|0)*CELL+(s&&DZ[o]*s));d.scale.set(CELL,.1,CELL);d.updateMatrix();im.setMatrixAt(i,d.matrix);});floorG.add(im);
  const win=new Set(windowsHere().map(w=>(w.z*W+w.x)+':'+(w.c*W+w.a))),edges=[];for(const k of ks)if(open[k])for(let i=0;i<4;i++){const x=k%W+DX[i],z=(k/W|0)+DZ[i];if(win.has((z*W+x)+':'+k)||x<0||z<0||x>=W||z>=H||map.g[z][x]===1)continue;edges.push([(k%W+DX[i]*.53)*CELL,((k/W|0)+DZ[i]*.53)*CELL,!!DX[i]]);}
  if(!edges.length)return;const bars=[[1.1,.1,.14,0],[.62,.05,.06,0],[.08,.16,.3,0]],rail=new THREE.InstancedMesh(G.box,steelM,edges.length*7);let n=0;
  const put=(x,y,z,w,h,p,turn)=>{d.position.set(x,y,z);d.scale.set(turn?p:w,h,turn?w:p);d.updateMatrix();rail.setMatrixAt(n++,d.matrix);};
  for(const[x,z,turn]of edges){for(const[y,h,p]of bars)put(x,y,z,CELL,h,p,turn);for(const o of[-1.95,-.65,.65,1.95])put(x+(turn?0:o),.55,z+(turn?o:0),.08,1.1,.08,turn);}floorG.add(rail);
}
/* A harbor ("water" on a floor: how far down the sea is). The water lies lower than the floor, which ends in a stone edge, and boats beside an open edge float in it. */
const waterDepth=()=>clamp(+((map.data||{}).water)||0,0,4);
const afloat=k=>{const p=map.props.get(k);if(!p||!map.open||!waterDepth()||!(p.type==='ship'||p.type==='parked'||p.place==='rowboat'))return false;const x=k%map.W,z=k/map.W|0;return[0,1,2,3].some(i=>map.open[(z+DZ[i])*map.W+x+DX[i]]);};
// the ground plane of the whole map, without the tiles that are water
function quayFloor(W,H,seg){const g=new THREE.PlaneGeometry(W*CELL,H*CELL,W*seg,H*seg),ix=[],n=W*seg,old=g.index.array;for(let i=0;i<n*H*seg;i++){const k=((i/n|0)/seg|0)*W+((i%n)/seg|0);if(!map.open[k]&&!afloat(k))for(let j=0;j<6;j++)ix.push(old[i*6+j]);}g.setIndex(ix);return g;}
function harbor(W,H,open,deep){
  const tex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#14596c';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=(i*97)%w,y=(i*61)%h,l=14+(i*37)%40;g.strokeStyle=i%3?'rgba(120,220,224,.3)':'rgba(4,36,52,.4)';g.lineWidth=1+i%3;for(const d of[0,-w]){g.beginPath();g.moveTo(x+d,y);g.quadraticCurveTo(x+d+l/2,y-6,x+d+l,y);g.stroke();}}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(70,70);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(700,700),bas(0xffffff,{map:tex}));sea.rotation.x=-Math.PI/2;sea.position.set(W/2*CELL,-deep,H/2*CELL);sea.userData.moves=true;floorG.add(sea);turners.push(()=>{tex.offset.set(time*.006,Math.sin(time*.35)*.01);sea.position.y=-deep+Math.sin(time*.9)*.03;});
  const wet=k=>!!open[k]||afloat(k),edge=[],rails=[],d=new THREE.Object3D();
  for(let k=0;k<W*H;k++){if(wet(k))continue;const x=k%W,z=k/W|0;let by=false;for(let i=0;i<4;i++){const u=x+DX[i],v=z+DZ[i];if(u<0||v<0||u>=W||v>=H||!wet(v*W+u))continue;by=true;if(map.g[z][x]!==1&&open[v*W+u])rails.push([x+DX[i]*.47,z+DZ[i]*.47,!!DX[i]]);}if(by)edge.push(k);}
  const wall=new THREE.InstancedMesh(G.box,lam(0x3c6470),edge.length),lip=new THREE.InstancedMesh(G.box,lam(0x86aab2),edge.length);edge.forEach((k,i)=>{d.position.set(k%W*CELL,-deep/2-.32,(k/W|0)*CELL);d.scale.set(CELL,deep+.6,CELL);d.updateMatrix();wall.setMatrixAt(i,d.matrix);d.position.y=-.13;d.scale.set(CELL+.12,.24,CELL+.12);d.updateMatrix();lip.setMatrixAt(i,d.matrix);});floorG.add(wall,lip);
  const bars=[[1.1,.08,.1],[.6,.04,.05]],rail=new THREE.InstancedMesh(G.box,steelM,rails.length*5);let n=0;const put=(x,y,z,w,h,p,turn)=>{d.position.set(x,y,z);d.scale.set(turn?p:w,h,turn?w:p);d.updateMatrix();rail.setMatrixAt(n++,d.matrix);};
  for(const[x,z,turn]of rails){for(const[y,h,p]of bars)put(x*CELL,y,z*CELL,CELL,h,p,turn);for(const o of[-1.95,0,1.95])put(x*CELL+(turn?0:o),.55,z*CELL+(turn?o:0),.08,1.1,.08,turn);}floorG.add(rail);
}
// A ship in the harbor: out from the edge and down in the water, with a plank across, and it rides a little.
function moorShip(p,k){
  const W=map.W,x=k%W,z=k/W|0,i=[0,1,2,3].find(i=>{const q=(z-DZ[i])*W+x-DX[i];return map.g[z-DZ[i]]&&map.g[z-DZ[i]][x-DX[i]]!==1&&!map.props.has(q)||false;});if(i==null)return;const m=p.mesh,deep=waterDepth(),at=m.position.clone();m.userData.moves=true;
  at.x+=DX[i]*1.1;at.z+=DZ[i]*1.1;const turn=m.rotation.z,sway=()=>{m.position.set(at.x,-deep-.12+Math.sin(time*.8+x)*.06,at.z);m.rotation.z=turn+Math.sin(time*.6+x)*.008;};sway();turners.push(sway);
  const g=new THREE.Group(),cx=m.position.x-DX[i]*1.1,cz=m.position.z-DZ[i]*1.1;g.position.set(cx,0,cz);g.rotation.y=facing(i);floorG.add(g);
  const plank=add(g,G.box,pm(0x9a7a4c),0,.16,-1.5,1,.08,2.2);plank.rotation.x=-.12;for(let j=0;j<5;j++)add(plank,G.box,pm(0x6a5236),0,.7,-.4+j*.2,.9,.5,.03);
  for(const s of[-1,1]){add(g,G.cyl,pm(0x2c343c),s*2.6,.24,-2.35,.17,.48,.17);add(g,G.cyl,pm(0x2c343c),s*2.6,.5,-2.35,.25,.09,.25);const r=add(g,G.cyl,pm(0xb8a67c),s*2.6,-.05,-1.5,.035,1.9,.035);r.rotation.x=Math.PI/2+.45;}
}
/* A beach. The sea lies along the sides of the map that are nothing but open edge (~), with waves that run up the sand and back. Walls are dunes with grass. */
function coastline(W,H,open,wall){
  const tex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2f9fb8';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=(i*97)%w,y=(i*61)%h,l=10+(i*37)%34;g.strokeStyle=i%3?'rgba(190,240,240,.28)':'rgba(16,90,120,.3)';g.lineWidth=1+i%3;for(const d of[0,-w]){g.beginPath();g.moveTo(x+d,y);g.quadraticCurveTo(x+d+l/2,y-5,x+d+l,y);g.stroke();}}});tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(70,40);
  const all=(n,f)=>{for(let i=0;i<n;i++)if(!open[f(i)])return false;return true;},far=300;
  for(let s=0;s<4;s++){const ns=s%2===0,n=ns?W:H,depth=ns?H:W;let d=0;while(d<depth&&all(n,i=>ns?(s?H-1-d:d)*W+i:i*W+(s===1?W-1-d:d)))d++;if(!d)continue;
    // g: x runs along the water's edge, and -z out to sea
    const g=new THREE.Group(),mid=(ns?W-1:H-1)/2*CELL,edge=(d-.5)*CELL;g.userData.moves=true;g.position.set(ns?mid:s===1?(W-1)*CELL-edge:edge,0,ns?s?(H-1)*CELL-edge:edge:mid);g.rotation.y=[0,-Math.PI/2,Math.PI,Math.PI/2][s];floorG.add(g);
    const flat=(z,deep,y,m)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(far*2,deep),m);o.rotation.x=-Math.PI/2;o.position.set(0,y,z);g.add(o);return o;};
    flat(.4,3.4,.012,bas(0xb08a58,{transparent:true,opacity:.42,depthWrite:false}));const sea=flat(-far/2-.6,far,.03,bas(0xffffff,{map:tex}));
    const wash=[0,1,2].map(i=>[flat(0,1.9,.04+i*.004,bas(0x9fe0e4,{transparent:true,opacity:.4,depthWrite:false})),flat(0,.28,.05+i*.004,bas(0xffffff,{transparent:true,opacity:.9,depthWrite:false})),i]);
    turners.push(()=>{tex.offset.set(time*.01,Math.sin(time*.4)*.012);sea.position.z=-far/2-.6+Math.sin(time*.8)*.25;for(const[a,b,i]of wash){const t=(time*.13+i/3)%1,z=-5+6.4*Math.sin(Math.min(1,t*1.5)*Math.PI/2)-(t>.667?(t-.667)*4.5:0),k=t<.12?t/.12:t>.667?1-(t-.667)*3:1;b.position.z=z;a.position.z=z-1;b.material.opacity=.9*k;a.material.opacity=.4*k;}});}
  const heap=[],tuft=[],h=(x,z,n)=>{const v=Math.sin(x*12.99+z*78.2+n*37.7)*43758.5;return v-Math.floor(v);};
  for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(wall(x,z)){const top=1.5+1.1*h(x,z,0);heap.push([x*CELL+(h(x,z,1)-.5)*.6,z*CELL+(h(x,z,2)-.5)*.6,3+.5*h(x,z,3),top]);for(let i=0;i<5;i++){const a=h(x,z,4+i)*TAU,r=h(x,z,9+i)*1.7;tuft.push([x*CELL+Math.cos(a)*r,z*CELL+Math.sin(a)*r,top*Math.sqrt(Math.max(0,1-r*r/8.4)),.5+.6*h(x,z,14+i),a]);}}
  if(heap.length){const o=new THREE.Object3D(),sand=lam(0xffffff,{map:viewPlates('beach')[0]}),im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,18,10),sand,heap.length);heap.forEach(([x,z,r,t],i)=>{o.position.set(x,-.1,z);o.scale.set(r,t,r);o.rotation.set(0,x+z,0);o.updateMatrix();im.setMatrixAt(i,o.matrix);});floorG.add(im);
    const gr=new THREE.InstancedMesh(G.cone,lam(0x8a9a4a),tuft.length*3);let n=0;for(const[x,z,y,l,a]of tuft)for(let i=0;i<3;i++){o.position.set(x+(i-1)*.12,y+l*.4,z+(i%2)*.1);o.scale.set(.05,l,.05);o.rotation.set((i-1)*.32,a,.25*(i-1));o.updateMatrix();gr.setMatrixAt(n++,o.matrix);}floorG.add(gr);}
}
// The upper deck of a tall part of a floor: a narrow walkway with a railing, on the sides that "walk" lists (0 to 3, as for the start tile). Nobody goes up there.
function walkways(a){
  const y=3.5;for(const s of Array.isArray(a.walk)?a.walk:[]){const ew=!!DX[s],len=(ew?a.d:a.w)*CELL,g=new THREE.Group(),b=(m,x,yy,z,w,h,d)=>add(g,G.box,m,x,yy,z,w,h,d);
    g.position.set((ew?(DX[s]>0?a.x+a.w-.5:a.x-.5):a.x+(a.w-1)/2)*CELL,0,(ew?a.z+(a.d-1)/2:(DZ[s]>0?a.z+a.d-.5:a.z-.5))*CELL);g.rotation.y=Math.atan2(-DX[s],-DZ[s]);
    b(pm(0x5c6880),0,y+.07,.7,len,.14,1.4);b(pm(0xe07c34),0,y+.07,1.41,len,.1,.03);b(pm(0x9ff2ff,'bas'),0,y-.02,1.3,len,.03,.08);b(steelM,0,y+1.1,1.36,len,.08,.1);b(steelM,0,y+.62,1.36,len,.04,.05);
    const n=Math.round(len/2);for(let i=0;i<=n;i++)b(steelM,-len/2+.05+i*(len-.1)/n,y+.62,1.36,.07,1,.07);floorG.add(g);bake(g,'walkway'+len);}
}
const lampM=bas(0xffffff),{geometry:poolGeo,material:poolM}=disc(0xffffff,1,.16);
// Empties a group for good: what moves in it stops, and what was made for it alone leaves the graphics memory.
function sweep(root){
  const inside=o=>{while(o&&o!==root)o=o.parent;return!!o;};for(let i=mixers.length-1;i>=0;i--)if(inside(mixers[i].g))mixers.splice(i,1);
  root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.skeleton)o.skeleton.dispose();if(o.geometry&&/^(Circle|Plane|Torus)/.test(o.geometry.type))o.geometry.dispose();});root.clear();
}
// Takes the old floor down. Its people stop moving, and the map it was built from lets go of its figures: a visited floor stays in run.floors.
function dropFloor(){
  const old=floorG;if(isRoam())roamHang(false);world.remove(old);sweep(old);markers.forEach(m=>m.clear());
  if(builtMap&&builtMap!==map){for(const p of builtMap.props.values())p.mesh=null;for(const e of builtMap.enc.values())e.mesh=null;}
}
/* The models of people, enemies and ships leave the memory by the same rule as furniture: when neither this place nor the one before it used them.
   placeNo counts the places, and used (shipUsed for ships) is the count when a model was last asked for or drawn. The crew, their ship and allies, whoever waits
   on this floor and anything still in a scene stay. A model that this browser could not store stays too, because it would have to download again.
   With among, a set of characters, only those are looked at, and it does not matter that this floor used them: farParts() has just sent these people away. */
function freeModels(among){
  const keep=new Set(),pin=h=>{if(!h)return;h=Object.assign({},h);ensurePack(h);keep.add(packPick(h));},live=new Set(),parts=(root,fn)=>root.traverse(o=>{if(o.geometry)fn(FULL.get(o)||o.geometry);for(const m of[].concat(o.material||[]))if(m.map&&m.map!==glowTex)fn(m.map);});
  for(const h of party.concat(((run&&run.away)||[]).map(a=>a.who)))pin(h);if(run)alliesFor().forEach(pin);for(const e of map.enc.values())for(const kind of e.group)pin(foeLook(kind,!!e.fists));
  for(const s of[world,arena,space,duel,fpScene,stage,VW.scene])if(s)parts(s,x=>live.add(x));
  const idle=(root,used)=>{if(!among&&used>=placeNo-1)return false;let on=false;parts(root,x=>{on=on||live.has(x);});return!on;};
  for(const id in PACKS)for(const k in PACKS[id].chars){const c=PACKS[id].chars[k];if(c.lazy&&c.gltf&&(!among||among.has(c))&&!keep.has(c)&&(c.own||modelStore.has.has(c.key))&&idle(c.gltf.scene,c.used|0))viewFree(c);}
  if(!among)for(const k in SHIP_MODEL)if(k!==myShip&&!SHIP_FILES[k]&&modelStore.has.has('ships-'+WEAPON_REV+'-'+k+'.gltf.json')&&idle(SHIP_MODEL[k],shipUsed[k]|0)){freeParts(SHIP_MODEL[k]);delete SHIP_MODEL[k];}
}
/* Parts of a floor that the crew has walked away from. The people there leave the memory, with their models, and what stands there is not drawn.
   They come back when the crew does, before anyone can see them: what counts is the way round the walls, in steps (diagonal ones too), and a person is
   only drawn within 11.5 tiles. Two distances, so that a few steps back and forth do nothing. First person floors keep everyone, because the figures there
   are also what the player bumps into. leaves() notes who stands in a group and how to draw them, and userData.out is set while they are gone. */
const PART={back:17,gone:19};let partAt='',partOf=null,partBack=Promise.resolve();
const leaves=(c,g,who,put)=>(c.userData.leaves||(c.userData.leaves=[])).push({g,who,put});
// The model for someone on a new floor. Whoever turns out to stand far away can wait, unless this browser has yet to store their model.
const needNear=async(c,who)=>{await null;const w=who(),m=charOf(w);if(c.userData.out&&m&&modelStore.has.has(m.key))return null;const ok=await needChar(w);if(ok&&map&&c.userData.out)freeSoon([w]);return ok;};
// Lets go of the models of people who are out of sight. A moment later, because someone near who waited for the same model has yet to be drawn with it.
const freeSoon=l=>setTimeout(()=>{if(map)freeModels(new Set(l.map(charOf)));});
const charOf=w=>{w=Object.assign({},w);ensurePack(w);return packPick(w);};
function stepsFrom(x,z){
  const W=map.W,H=map.H,far=new Uint16Array(W*H).fill(65535),list=[z*W+x],shore=!!VIEWS[viewSet].shore;far[list[0]]=0;
  for(let i=0;i<list.length;i++){const k=list[i],x=k%W,z=k/W|0;if(i&&map.g[z][x]===1&&!shore&&!(map.open&&map.open[k]))continue;
    for(let b=Math.max(0,z-1);b<=Math.min(H-1,z+1);b++)for(let a=Math.max(0,x-1);a<=Math.min(W-1,x+1);a++){const n=b*W+a;if(far[n]===65535){far[n]=far[k]+1;list.push(n);}}}
  return far;
}
function farParts(){
  if(!map||!floorG||builtMap!==map||KIT||map.data&&map.data.fps)return;const at=pos.x+','+pos.z;if(partOf===floorG&&partAt===at)return;partOf=floorG;partAt=at;
  const far=stepsFrom(pos.x,pos.z),dim=Math.max(PART.gone,Math.ceil(world.fog.far/CELL)+3),free=new Set(),back=[];
  for(const[k,p]of map.props){const c=p.mesh,U=c&&c.userData;if(!c||p.type!=='scenery'&&!U.leaves)continue;const d=far[k];c.visible=d<=dim;if(!U.leaves)continue;
    if(d>PART.gone&&!U.away){U.away=true;if(!U.out){U.out=true;for(const f of U.leaves){sweep(f.g);for(const n of['pose','b','anim','rig'])delete f.g.userData[n];free.add(charOf(f.who()));}}}
    else if(d<=PART.back&&U.away){U.away=false;back.push([d,c]);}}
  if(free.size)freeModels(free);
  // the nearest first, and one place at a time, so that the game keeps running smoothly
  for(const[,c]of back.sort((a,b)=>a[0]-b[0]))partBack=partBack.then(()=>comeBack(c)).catch(e=>console.warn(e));
}
async function comeBack(c){
  const U=c.userData,here=()=>U.out&&!U.away&&c.parent;if(!here())return;await Promise.all(U.leaves.map(f=>needChar(f.who())));
  if(!here()){if(U.out)freeSoon(U.leaves.map(f=>f.who()));return;}
  U.out=false;for(const f of U.leaves){f.put();const ld=needChar(f.who());if(ld)ld.then(ok=>{if(ok&&c.parent)f.put();});}
  await new Promise(r=>setTimeout(r,20));
}
// "only" on a thing says when it is there at all, such as somebody who comes for one talk. Until then it is kept in m.away, which a saved game counts as still to come.
// Nobody is put where the captain stands: they come the next time this is asked. Answers whether anything changed.
function comeAndGo(m){
  let changed=false;if(!m||!m.data)return changed;const due=t=>Array.isArray(t.ifGoal)?t.ifGoal.includes(run.goal)&&cond({...t,ifGoal:''}):cond(t),off=k=>{const p=m.props.get(k);(m.away||(m.away=new Map())).set(k,p);m.props.delete(k);changed=true;};
  for(const[k,p]of[...m.props])if(p.only&&typeof p.only==='object'&&!due(p.only))off(k);
  if(m.away)for(const[k,p]of[...m.away])if(due(p.only)&&!m.props.has(k)&&!(m===map&&kk(pos.x,pos.z)===k)){m.away.delete(k);m.props.set(k,p);changed=true;}
  return changed;
}
// "then" on a thing says how it looks once something has happened, such as a lamp that has been lit. It can be a list, and the first that fits counts. With "who" and "doing",
// somebody is there, such as on a bench that was empty. Answers whether anything on this floor changed.
function thenLooks(){
  let changed=comeAndGo(map);if(map&&map.data)for(const p of new Set(map.props.values())){const all=p.then;if(!all||typeof all!=='object')continue;
    const t=[].concat(all).find(o=>o&&cond(o)),on=!!t;if(!p.before)p.before={name:p.name,art:p.art,use:p.use,type:p.type,place:p.place,who:p.who,doing:p.doing};if((t||null)===(p.changed||null))continue;changed=true;
    Object.assign(p,p.before);if(on&&t.who&&castOf(t.who))Object.assign(p,{type:'person',who:t.who,doing:t.doing,with:p.with||[]});if(on)for(const k of['name','art','use'])if(typeof t[k]==='string')p[k]=t[k].slice(0,k==='use'?40:200);if(on&&PT_DATA.PLACES[t.place])Object.assign(p,{type:'scenery',place:t.place});p.changed=t;}
  return changed;
}
function buildWorld(){
  if(floorG)dropFloor();thenLooks();
  {const here=map.data||map;if(floorOf!==here){floorOf=here;placeNo++;propsBefore=propsHere;propsHere=new Set();}}builtMap=map;
  for(const g of floorShips){const i=shipHolders.indexOf(g);if(i>=0)shipHolders.splice(i,1);}floorShips=[];
  setView(viewNow());setDark(isDark());
  floorG=new THREE.Group();world.add(floorG);lamps=[];markers=[];turners=[];shipTraffic();shipAdrift();floorWhales();
  // where a floor has open edges, there is nothing under them but the world outside
  const open=map.open||[],airy=open.some(v=>v),shore=!!VIEWS[viewSet].shore,out=shore?60:airy?0:30,wall=(x,z)=>map.g[z][x]===1&&!open[z*map.W+x];
  const W=map.W,H=map.H,plate=viewPlates(viewSet)[1],t=plate.clone();t.needsUpdate=true;t.repeat.set(W+out,H+out);
  const // light falls on corners, so ground that is lit by a lamp needs a corner every half tile
    seg=darkOn?2:0,fl=new THREE.Mesh(new THREE.PlaneGeometry((W+out)*CELL,(H+out)*CELL,(W+out)*seg||1,(H+out)*seg||1),groundM);if(groundM.map)groundM.map.dispose();groundM.map=t;fl.rotation.x=-Math.PI/2;fl.position.set((W-1)/2*CELL,0,(H-1)/2*CELL);floorG.add(fl);const deep=airy&&!shore?waterDepth():0;if(deep)fl.geometry=quayFloor(W,H,seg||1);
  const TOP=clamp(+((map.data||{}).height)||3.5,3.5,10),slim=windowHoles(TOP);
  if(shore)coastline(W,H,open,wall);else if(deep)harbor(W,H,open,deep);else if(airy)openEdges(W,H,open,slim);outside();
  // beside a part with a higher ceiling, the wall has a second storey on top
  const tall=Array.isArray((map.data||{}).tall)&&!!map.data.tall.length,blocks=[];wallParts=new Map();
  if(!shore)for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(wall(x,z)){let up=TOP;if(tall)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)up=Math.max(up,topAt(x+i,z+j));
    const thin=slim.get(z*W+x);if(thin!=null){wallParts.set(z*W+x,[[0,TOP]]);const e=CELL/2-.2;blocks.push([x*CELL-DX[thin]*e,TOP/2,z*CELL-DZ[thin]*e,DX[thin]?.4:CELL,TOP,DX[thin]?CELL:.4]);continue;}
    const edge=x===0||z===0||x===W-1||z===H-1,h=up>TOP?TOP:edge?Math.max(5,TOP+.3):TOP;blocks.push([x*CELL,h/2,z*CELL,CELL,h,CELL]);if(up>TOP)blocks.push([x*CELL,(TOP+up+.3)/2,z*CELL,CELL,up+.3-TOP,CELL]);wallParts.set(z*W+x,up>TOP?[[0,h],[TOP,up+.3]]:[[0,h]]);}
  if(tall)for(let z=0;z<H;z++)for(let x=0;x<W;x++){const t=topAt(x,z);if(t<=TOP||wall(x,z))continue;for(let i=0;i<4;i++){const u=x+DX[i],v=z+DZ[i];if(u<0||v<0||u>=W||v>=H||wall(u,v))continue;const o=topAt(u,v);if(o<t)blocks.push([(x+DX[i]*.54)*CELL,(o+t+.3)/2,(z+DZ[i]*.54)*CELL,DX[i]?.32:CELL,t+.3-o,DX[i]?CELL:.32]);}}
  const im=new THREE.InstancedMesh(G.box,wallM,blocks.length),d=new THREE.Object3D();
  blocks.forEach((b,i)=>{d.position.set(b[0],b[1],b[2]);d.scale.set(b[3],b[4],b[5]);d.updateMatrix();im.setMatrixAt(i,d.matrix);});
  floorG.add(im);if(tall)for(const a of map.data.tall)walkways(a);
  if(map.roof){const ks=[];map.roof.forEach((v,k)=>{if(v)ks.push(k);});if(ks.length){
    const rm=new THREE.InstancedMesh(G.box,roofM,ks.length),lit=TOP>4||darkOn||VIEWS[viewSet].dark?[]:ks.filter(k=>(k%W+(k/W|0)*2)%3===0),lm=new THREE.InstancedMesh(G.box,bas((VIEWS[viewSet].lamps||[0xbfe8ff])[0]),Math.max(1,lit.length));lm.count=lit.length;if(!!roofM.map===!!VIEWS[viewSet].plain)roofM.needsUpdate=true;roofM.map=VIEWS[viewSet].plain?null:wallM.map;
    ks.forEach((k,i)=>{d.position.set(k%W*CELL,topAt(k%W,k/W|0)+.14,(k/W|0)*CELL);d.scale.set(CELL,.28,CELL);d.updateMatrix();rm.setMatrixAt(i,d.matrix);});lit.forEach((k,i)=>{d.position.set(k%W*CELL,topAt(k%W,k/W|0)-.01,(k/W|0)*CELL);d.scale.set(1.5,.05,.34);d.updateMatrix();lm.setMatrixAt(i,d.matrix);});floorG.add(rm,lm);}}
  const tubes=[],pools=[];let tc=0;if(!shore)for(let z=1;z<H-1&&tc<26;z++)for(let x=1;x<W-1;x++){if(map.g[z][x]||(x*31+z*17)%(darkOn?12:4))continue;const hung=map.props.get(z*W+x);for(let i=0;i<4;i++)if(wall(x+DX[i],z+DZ[i])&&!(hung&&hung.back===i&&[...PT_DATA.PICTURES,...PT_DATA.THINGS].includes(hung.place))){ // no lamp in front of a picture or a mirror
    const col=darkOn?0xc02a20:(VIEWS[viewSet].lamps||[0x4fe0ff,0xffb03a])[(x+z)%3?0:1],tx=x*CELL+DX[i]*1.9,tz=z*CELL+DZ[i]*1.9;tubes.push([col,tx,2.7,tz,DX[i]?.08:.9,.12,DZ[i]?.08:.9]);pools.push([col,x*CELL+DX[i]*.6,.03,z*CELL+DZ[i]*.6,3.4,3.4,1]);const s=glow(col,2.4,.7);s.position.set(tx-DX[i]*.1,2.7,tz-DZ[i]*.1);s.userData.moves=true;floorG.add(s);
    lamps.push({s,p:R()*9});tc++;break;}}
  // the lamps, and the light each throws on the floor
  const many=(list,geo,m,flat)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,m,list.length),c=new THREE.Color();d.rotation.set(flat?-Math.PI/2:0,0,0);list.forEach(([col,x,y,z,...size],i)=>{d.position.set(x,y,z);d.scale.set(...size);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.setHex(col));});floorG.add(im);};
  many(tubes,G.box,lampM);many(pools,poolGeo,poolM,true);
  for(const[k,e]of map.enc)placeEnc(k,e);doorFrames();
  // a marked tile can have something on the ground or overhead that nobody bumps into
  for(const c in map.marks||{}){const L=((map.data||{}).legend||{})[c];if(L&&L.kind==='mark'&&PT_DATA.OVER.includes(L.place))for(const k of map.marks[c]){const g=new THREE.Group();g.position.set(k%W*CELL,0,(k/W|0)*CELL);g.rotation.y=facing(L.dir==null?2:L.dir);floorG.add(g);if(L.place==='light')turners.push(()=>{const on=cond(L)&&isLit(L);if(on!==g.visible)g.visible=on;});furnish(g,L.place,String(L.sign||'').slice(0,40));}}
  const done=new Set();
  for(const[k,p]of map.props){if(done.has(p))continue;done.add(p);
    if(p.type==='ship'||p.type==='parked'){p.mesh=buildShip(0x8a90a0,0xa0522d,p.model);floorShips.push(p.mesh);if(p.model)wantShip(p.model);const cs=p.cells||[[1,1],[2,1]],ax=cs.reduce((a,c)=>a+c[0],0)/cs.length,az=cs.reduce((a,c)=>a+c[1],0)/cs.length;p.mesh.position.set(ax*CELL,0,az*CELL);if(cs.length>1&&cs[0][0]===cs[1][0])p.mesh.rotation.y=Math.PI/2;if((p.dir|0)>1)p.mesh.rotation.y+=Math.PI;p.mesh.scale.setScalar(cs.length===1?.5:p.model?.75:1);floorG.add(p.mesh);if(afloat(k))moorShip(p,k);continue;}
    if(p.type==='wallterm'){
      // a screen on every side of this wall tile that faces open floor
      const x=k%W,z=k/W|0,g=new THREE.Group(),n=run&&STORY?unread():0;p.screens=[];
      for(let i=0;i<4;i++){const ax=x+DX[i],az=z+DZ[i];if(ax<0||az<0||ax>=W||az>=H||map.g[az][ax]===1)continue;
        const f=new THREE.Group(),sm=bas(n?0xffb03a:0x4fe0ff,{transparent:true,opacity:.85});p.screens.push(sm);f.position.set(DX[i]*(CELL/2+.04),0,DZ[i]*(CELL/2+.04));f.rotation.y=Math.atan2(DX[i],DZ[i]);
        add(f,G.box,darkM,0,1.75,0,1.9,1.4,.1);add(f,G.box,sm,0,1.82,.06,1.6,1,.02);add(f,G.box,steelM,0,1.0,.14,1.5,.08,.34);add(f,G.box,bas(0x0a1020),0,2.05,.075,1.2,.06,.01);add(f,G.box,bas(0x0a1020),0,1.85,.075,.9,.06,.01);add(f,G.box,bas(0x0a1020),0,1.65,.075,1.1,.06,.01);bake(f,'wallterm');
        const s=glow(0x4fe0ff,3,.45);s.position.set(0,1.8,.5);f.add(s);g.add(f);}
      p.mesh=g;g.position.set(x*CELL,0,z*CELL);floorG.add(g);continue;}
    placeK=k;p.mesh=unlessHidden(propMesh(p));placeK=-1;p.mesh.position.set((k%W)*CELL,0,(k/W|0)*CELL);if(p.type==='door'&&!doorAcrossX(k))p.mesh.rotation.y=Math.PI/2;if(PROP_TYPES.includes(p.type)||p.type==='term')p.mesh.rotation.y=propFacing(k);floorG.add(p.mesh);if(p.mesh.userData.face)markers.push(p.mesh);}
  settle(floorG);if(isRoam()&&fp.map===map)roamHang(true);freeProps();freeModels();
}
function doorAcrossX(k){const W=map.W,x=k%W,z=k/W|0,wall=(a,b)=>a<0||b<0||a>=W||b>=map.H||map.g[b][a]===1;return wall(x-1,z)&&wall(x+1,z)||!(wall(x,z-1)&&wall(x,z+1));}
/* The wall over a door or a staircase that is set into the wall, from y0 up. It is as high as the wall beside it (side: 0 to 3, as in DX and DZ), and
   the picture on it is the same piece that the wall beside it has there: cut off, not squeezed. buildWorld notes in wallParts what each wall tile is built from. */
let wallParts=new Map();const OVERS={};
function wallOver(g,x,z,side,y0,at,deep){
  const top=topAt(x,z);if(top<=3.6)return;const beside=s=>wallParts.get((z+DZ[s])*map.W+x+DX[s]);
  for(const[a,b]of beside(side)||beside((side+2)%4)||[[0,top]]){if(a&&a>=top)continue;const from=Math.max(a,y0),key=[from,a,b].join();let q=OVERS[key];
    if(!q){q=OVERS[key]=new THREE.BoxGeometry(1,1,1);const u=q.attributes.uv,p=q.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,(from+(p.getY(i)+.5)*(b-from)-a)/(b-a));}
    add(g,q,wallM,0,(from+b)/2,at,4,b-from,deep);}
}
function doorFrames(){
  if(!map.data||!map.marks)return;const lg=map.data.legend||{};
  for(const c in map.marks)if(lg[c]&&lg[c].kind==='door')for(const k of map.marks[c]){const f=new THREE.Group();add(f,G.box,steelM,-1.9,1.7,0,.2,3.4,.5);add(f,G.box,steelM,1.9,1.7,0,.2,3.4,.5);add(f,G.box,steelM,0,3.3,0,4,.25,.5);bake(f,'frame');wallOver(f,k%map.W,k/map.W|0,doorAcrossX(k)?1:0,3.4,0,.5);
    f.position.set((k%map.W)*CELL,0,(k/map.W|0)*CELL);if(!doorAcrossX(k))f.rotation.y=Math.PI/2;floorG.add(f);}
}
async function openDoor(k){const p=map.props.get(k);if(!p)return;const m=p.mesh,cell=doorLook(p)==='cell';map.props.delete(k);if(isRoam())fp.stale=true;
  // a barred door slides sideways into the wall, and any other goes up
  if(cell){tone('square',180,90,.08,.12);noise(.6,.12,1400);}else{tone('sawtooth',70,160,.3,.14);noise(.25,.15,900);}
  if(m){m.matrixAutoUpdate=true;const x=m.position.x,z=m.position.z,r=m.rotation.y;await tween(cell?.7:.3,t=>{const s=3.6*ease(t);if(cell)m.position.set(x-Math.cos(r)*s,0,z+Math.sin(r)*s);else m.position.y=3.3*ease(t);});floorG.remove(m);if(cell)tone('square',90,50,.12,.16);}reveal();}
// Draws one thing again, after "then" has changed it
function redoProp(k){const p=map.props.get(k);if(!p||!floorG)return null;if(p.mesh){floorG.remove(p.mesh);const i=markers.indexOf(p.mesh);if(i>=0)markers.splice(i,1);}placeK=k;p.mesh=propMesh(p);placeK=-1;p.mesh.position.set((k%map.W)*CELL,0,(k/map.W|0)*CELL);floorG.add(p.mesh);if(isRoam())fp.stale=true;return p.mesh;}
function refreshDoors(){if(state==='explore'&&map&&map.data&&floorG&&(thenLooks()||[...map.props.values()].some(p=>p.type==='door')))buildWorld();}
function placeEnc(k,e){
  if(roamFloor())return roamSpawn(e);
  if(e.mesh){floorG.remove(e.mesh);const i=markers.indexOf(e.mesh);if(i>=0)markers.splice(i,1);}
  const lead=e.group.find(v=>FOES[v]&&FOES[v].captain)||e.group.find(v=>!isDrone(v))||e.group[0]||'drone',b=buildFoe(lead,!!e.fists);
  b.g.position.set((k%map.W)*CELL,0,(k/map.W|0)*CELL);floorG.add(b.g);e.mesh=b.g;markers.push(b.g);
  const who=foeLook(lead,!!e.fists),ld=who&&needChar(who);if(ld)ld.then(ok=>{if(ok&&map&&e.mesh===b.g&&b.g.parent===floorG)placeEnc(k,e);});
}
function removeEnc(k){const e=map.enc.get(k);if(!e)return;floorG.remove(e.mesh);const i=markers.indexOf(e.mesh);if(i>=0)markers.splice(i,1);map.enc.delete(k);if(isRoam()&&fp.loaded)roamFoes();}
function removeProp(k){const p=map.props.get(k);if(!p)return;floorG.remove(p.mesh);const i=markers.indexOf(p.mesh);if(i>=0)markers.splice(i,1);map.props.delete(k);if(isRoam())fp.stale=true;}
// A searchlight (a marked tile whose place is "light") can go on and off: "beat": [4, 0, 1] means that of every four steps the crew takes,
// it is on after the first two. Without a beat it is always on. Its "step" event only runs while it is on.
const isLit=L=>!Array.isArray(L.beat)||!(L.beat[0]>0)||L.beat.slice(1).includes(((run&&run.beat)|0)%L.beat[0]);
const lightAt=k=>{const lg=map.data&&!site&&map.data.legend;if(lg)for(const c in map.marks)if(lg[c]&&lg[c].kind==='mark'&&lg[c].place==='light'&&map.marks[c].includes(k))return lg[c];return null;};
const litNow=k=>{const L=lightAt(k);return!!L&&cond(L)&&isLit(L);};
/* What the crew can see goes on the map: every tile that is on the screen now, with nothing in the way. Lines go out from the camera over the width of the picture, and each
   one goes on until something stops it: a wall, a shut door, or a thing that is as high and as wide as a person's view (SCREENS in data.js). Past railings, windows, people,
   low things and the legs of a ship it goes on. Where the fog hides everything, it ends. look() is asked in every frame of a step or a turn, so what only comes by for a moment counts too. */
const LOOK={step:.012,fog:.85}; // the angle between two lines, and how much of the way from the start of the fog to its end can still be made out
// What a thing on tile k hides: 0 nothing, 1 what is behind it, along z, 2 the same along x, 3 both
function screenAt(k){
  const p=map.props.get(k);if(!p||p.back!=null)return 0;if(p.type==='door')return doorLook(p)==='cell'?0:doorAcrossX(k)?1:2;
  const n=PT_DATA.SCREENS[p.place];return!n?0:n>1?3:(p.dir|0)%2?2:1;
}
const shelfAt=(k,d)=>{const n=between(k,d);return n>=0&&!!PT_DATA.SCREENS[map.props.get(n).place];};
function look(){
  const s=map.seen,W=map.W,H=map.H,F=isRoam()&&fp.map===map?fp:null,up=Math.tan(wCam.fov*Math.PI/360),wide=Math.atan(up*wCam.aspect);
  let ex=pos.px,ez=pos.pz,yaw=pos.yaw,far=world.fog.near+(world.fog.far-world.fog.near)*LOOK.fog;
  if(F){const e=fpEye(),back=FPVIEWS[fpView].back?(F.back||0)*Math.cos(F.pitch):0;yaw=F.yaw;ex=e[0]+Math.sin(yaw)*back;ez=e[2]+Math.cos(yaw)*back;
    // whoever looks at their feet or at the ceiling sees only what is close
    const over=Math.abs(F.pitch)-Math.atan(up);if(over>0)far=Math.min(far,(F.pitch<0?e[1]:Math.max(0,F.top-e[1]))/Math.tan(over));}
  ex/=CELL;ez/=CELL;far/=CELL;const wall=(x,z)=>map.g[z][x]===1&&!(map.open&&map.open[kk(x,z)]),x0=Math.round(ex),z0=Math.round(ez);if(x0<0||z0<0||x0>=W||z0>=H)return;
  for(let i=0,all=Math.ceil(2*wide/LOOK.step);i<=all;i++){
    const a=yaw-wide+2*wide*i/all,dx=-Math.sin(a),dz=-Math.cos(a),sx=dx<0?-1:1,sz=dz<0?-1:1,ix=1/Math.max(1e-9,Math.abs(dx)),iz=1/Math.max(1e-9,Math.abs(dz));
    // t: how far along the line this tile begins. tx and tz: where the line comes to the next one
    let x=x0,z=z0,t=0,tx=(.5+(x0-ex)*sx)*ix,tz=(.5+(z0-ez)*sz)*iz;
    for(;;){
      const k=kk(x,z);s[k]=1;if(wall(x,z))break;
      // the walls beside this tile that face the camera, and the corner between two of them: far down a hall, they are too narrow for a line to meet every one
      const w=x>0&&ex>x-.5&&wall(x-1,z),e=x<W-1&&ex<x+.5&&wall(x+1,z),n=z>0&&ez>z-.5&&wall(x,z-1),o=z<H-1&&ez<z+.5&&wall(x,z+1);
      if(w)s[k-1]=1;if(e)s[k+1]=1;if(n){s[k-W]=1;if(w)s[k-W-1]=1;if(e)s[k-W+1]=1;}if(o){s[k+W]=1;if(w)s[k+W-1]=1;if(e)s[k+W+1]=1;}
      const end=Math.min(tx,tz),hide=screenAt(k);if(hide&1&&(ez+dz*t-z)*(ez+dz*end-z)<0||hide&2&&(ex+dx*t-x)*(ex+dx*end-x)<0)break;
      if(end>far)break;t=end;const d=tx<tz?sx>0?1:3:sz>0?2:0;if(shelfAt(k,d))break;
      if(tx<tz){x+=sx;tx+=ix;}else{z+=sz;tz+=iz;}if(x<0||z<0||x>=W||z>=H)break;}}
}
/* The crew remembers a place. Each act has floors of its own, so the town of act two is another floor than the town of act one, and a floor at night is another one than by day.
   What counts is the plan: floors of one size whose open tiles are nearly all the same are one place, whatever they are called. What was seen on one is then on the map of the
   others, except where a wall has come or gone. run.known keeps the places of the acts before: {W, H, t}, with a digit in t for each tile: 1 for seen and 2 for open, added up. */
const planOf=m=>({W:m.W,H:m.H,t:Array.from(m.seen,(s,k)=>(s?1:0)+(m.g[k/m.W|0][k%m.W]===1?0:2)).join('')});
function samePlace(a,b){if(a.W!==b.W||a.H!==b.H||a.t.length!==b.t.length)return false;let both=0,any=0;for(let i=0;i<a.t.length;i++){const p=a.t[i]>'1',q=b.t[i]>'1';if(p||q)any++;if(p&&q)both++;}return any>0&&both>=any*.95;}
// Puts on the map of floor m what the crew has seen of the same place before.
function recall(m){const now=planOf(m);for(const o of(run.known||[]).concat(Object.values(run.floors).filter(f=>f!==m&&f.W===m.W&&f.H===m.H).map(planOf)))if(samePlace(o,now))for(let k=0;k<now.t.length;k++)if(o.t[k]&1&&(o.t[k]^now.t[k])<2)m.seen[k]=1;}
// Before the floors of an act are let go
function keepPlaces(){
  const all=run.known=(run.known||[]).slice();
  for(const m of Object.values(run.floors)){if(!m.seen.some(v=>v))continue;recall(m);const p=planOf(m),i=all.findIndex(o=>samePlace(o,p));if(i<0)all.push(p);else all[i]=p;}
}
// Marks what the crew sees from here, and the tiles right around them, and draws the small map. Answers with the spots that the story leads to (spots()), for whoever needs them too.
function reveal(){
  const s=map.seen,W=map.W,H=map.H;
  for(let z=Math.max(0,pos.z-1);z<=Math.min(H-1,pos.z+1);z++)for(let x=Math.max(0,pos.x-1);x<=Math.min(W-1,pos.x+1);x++)s[kk(x,z)]=1;
  look();
  const M=smallMap();
  const COL={wallterm:'#4fe0ff',crate:'#ffb03a',med:'#5fe08a',term:'#ff7ad0',terminal:'#ff7ad0',lift:'#b07aff',sci:'#ffffff',person:'#ffffff',ship:'#4fe0ff',parked:'#8a90a0',door:'#c8d0e0',scenery:'#7a86a0'};
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){const k=kk(x,z);if(!s[k])continue;M.tile(x,z,map.open&&map.open[k]?'#0a0d18':map.g[z][x]===1?'#5a6884':'#141a2e');
    const dot=col=>M.box(x,z,1-3/M.u,1-3/M.u,col);
    const p=map.props.get(k);if(p&&(p.back==null||['frontdoor','lift','hatch','hole'].includes(p.place)))dot(COL[p.type]);if(map.enc.has(k))dot('#ff4a4a');else if(litNow(k))dot('#f0e0a0');}
  // a window closes the gap in the wall
  for(const w of windowsHere())if(s[kk(w.x,w.z)]){const long=1-2/M.u;M.tile(w.a,w.c,'#5a6884');M.box(w.a,w.c,DX[w.d]?.4:long,DX[w.d]?long:.4,'#8fdcec');}
  const next=spots();for(const l of next)M.ring(l);
  M.arrow(pos.x,pos.z,pos.dir*Math.PI/2,M.u*.6,M.u*.5,M.u*.5);farParts();return next;
}

/* ---------- where to go next: circles on the overhead map (waypoints.js works out which spots) ---------- */
const blankFloors=new WeakMap();
// A floor as it is now. One that the crew has not been to yet is only read, so that it does not end up in the saved game.
function peekFloor(fid){
  if(run.floors[fid]){if(run.floors[fid]!==map)comeAndGo(run.floors[fid]);return run.floors[fid];}const fl=((chapterNow()||{}).floors||[]).find(f=>f.id===fid);if(!fl)return null;
  if(!blankFloors.has(fl))blankFloors.set(fl,makeFloor(fl));return blankFloors.get(fl);
}
// The tiles that an event of this kind answers to. A searchlight is something to stay out of, never a place to go.
// props: byLetter() of the floor, so that not every spot has to go through all that stands on it
function spotCells(m,when,key,props){
  if(when==='step'){const L=((m.data||{}).legend||{})[key];return L&&L.kind==='mark'&&L.place!=='light'&&m.marks[key]||[];}
  if(when==='meet'||when==='win')return[...m.enc].filter(([,e])=>e.letter===key).map(([k])=>k);
  return(props.get(key)||[]).filter(([,p])=>(when!=='terminal'||p.type==='wallterm')&&(when!=='ship'||p.type==='ship')).map(([k])=>k);
}
const byLetter=m=>{const out=new Map();for(const e of m.props){const l=out.get(e[1].letter);if(l)l.push(e);else out.set(e[1].letter,[e]);}return out;};
// How the crew can get to every tile of this floor: {steps, doors}, doors being the locked ones on the way. A door with a rating can be hacked, so it does not count.
function walkFrom(x,z){
  const W=map.W,out=new Map([[kk(x,z),{steps:0,doors:[]}]]);
  for(let layer=[kk(x,z)];layer.length;){const later=[];
    for(let i=0;i<layer.length;i++){const k=layer[i],o=out.get(k);
      for(let d=0;d<4;d++){const a=k%W+DX[d],b=(k/W|0)+DZ[d],n=kk(a,b);if(a<0||b<0||a>=W||b>=map.H||out.has(n)||between(k,d)>=0)continue;
        const p=map.props.get(n),shut=p&&p.type==='door'&&p.locked&&!p.rating&&!(p.flag&&run.flags[p.flag]);
        out.set(n,{steps:o.steps+1,doors:shut?o.doors.concat(p.letter):o.doors,shut});
        if(shut)later.push(n);else if(isOpen(a,b)&&(!p||p.back!=null||p.type==='door'||p.type==='crate'))layer.push(n);}}
    layer=later;}
  return out;
}
// PT_WAYPOINTS.find(w) goes through every event of the act, which is too much for each step. All it knows it asks w, so what it asked last time is asked again, and
// only when an answer has changed does it look anew. n: the place to remember it in, one for each way of asking.
const WAYS=[];
function wayOn(w,n){
  const old=WAYS[n],flags=JSON.stringify(w.flags),same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.join()===b.join();
  if(old&&old.flags===flags&&['chapter','goal','task','at'].every(k=>old[k]===w[k])&&old.asked.every(([k,args,was])=>same(was,w[k](...args))))return old.out;
  const asked=[],ask=Object.assign({},w);for(const k of['fired','fits','allows','has','doors','lands','ship']){const met=new Map();ask[k]=(...args)=>{const id=args.length>1?args.join(' '):args[0];if(!met.has(id)){const a=w[k](...args);met.set(id,a);asked.push([k,args,a]);}return met.get(id);};}
  WAYS[n]={chapter:w.chapter,goal:w.goal,task:w.task,at:w.at,flags,asked,out:PT_WAYPOINTS.find(ask)};return WAYS[n].out;
}
// Tiles to circle on this floor, each a list of neighbours, or in space the worlds to land on.
function spots(){
  const ch=run&&!site&&chapterNow(),loc=ch&&run.loc,here=loc&&loc.type==='floor'?loc.id:'';if(!ch||!loc||(here?!map||map.id!==here:state!=='space'))return[];
  const way=here?walkFrom(pos.x,pos.z):null,known=new Map(),cells=(when,key)=>{const id=when+' '+key;let l=known.get(id);if(!l)known.set(id,l=near(when,key));return l;},letters=new Map(),on=(m,when,key)=>{if(!letters.has(m))letters.set(m,byLetter(m));return spotCells(m,when,key,letters.get(m));},near=(when,key)=>on(map,when,key).filter(k=>way.has(k)).sort((a,b)=>way.get(a).doors.length-way.get(b).doors.length||way.get(a).steps-way.get(b).steps);
  const w={chapter:ch,goal:run.goal,task:here?taskNow():null,at:here,flags:run.flags,fired:i=>!!run.fired[run.chapter+':'+i],fits:valuesFit,
    allows:o=>cond({ifCrew:o.ifCrew,ifNoCrew:o.ifNoCrew,ifDrawn:o.ifDrawn}),has:(f,when,key)=>{const m=f===here?map:peekFloor(f);return!!m&&(f===here?cells(when,key):on(m,when,key)).length>0;},
    // the door itself is not in the way of somebody who goes to it
    doors:(when,key)=>{const o=way.get(cells(when,key)[0]);return o.shut?o.doors.slice(0,-1):o.doors;},
    lands:id=>BODIES.some(b=>b.id===id)&&!run.sealed[id],ship:f=>{const m=peekFloor(f);if(!m||m.data.locked)return'';const p=[...m.props.values()].find(p=>p.type==='ship');return p&&(f!==here||cells('ship',p.letter).length)?p.letter:'';}};
  let l=wayOn(w,0);if(!l.length&&w.task)l=wayOn(Object.assign(w,{task:null}),1);if(!l.length&&here)l=wayOn(Object.assign(w,{doors:()=>[]}),2);
  if(!here)return l.filter(s=>s.body).map(s=>bodyById(s.body));
  // several tiles in a row with one letter are one spot; if there are more such groups, the nearest one will do
  return l.filter(s=>s.key).map(s=>{const all=cells(s.when,s.key).slice(),grp=all.splice(0,1),W=map.W;for(let i=0;i<grp.length;i++)for(let j=all.length;j--;)if(Math.abs(all[j]%W-grp[i]%W)<2&&Math.abs((all[j]/W|0)-(grp[i]/W|0))<2)grp.push(...all.splice(j,1));return grp;});
}
// round a group of tiles, on a map whose tiles are u wide and begin at ox, oz
// The small map of this floor, empty, 112 pixels wide. wide: how many tiles it shows across. A larger floor scrolls, with x and z in the middle. Places are in tiles.
function smallMap(wide=Math.max(map.W,map.H),x=0,z=0){
  const c=$('map').getContext('2d'),u=112/wide,off=(n,v)=>n<=wide?(112-n*u)/2:-clamp((v+.5)*u-56,0,n*u-112),ox=off(map.W,x),oz=off(map.H,z),X=x=>ox+(x+.5)*u,Z=z=>oz+(z+.5)*u;c.clearRect(0,0,112,112);
  return{u,tile(x,z,col){c.fillStyle=col;c.fillRect(ox+x*u,oz+z*u,u+.5,u+.5);},
    box(x,z,w,h,col){c.fillStyle=col;c.fillRect(X(x)-w*u/2,Z(z)-h*u/2,w*u,h*u);},
    dot(x,z,r,col){c.fillStyle=col;c.beginPath();c.arc(X(x),Z(z),r,0,TAU);c.fill();},
    // round a spot of one or more tiles that the story leads to
    ring(l){const xs=l.map(k=>k%map.W),zs=l.map(k=>k/map.W|0),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);circle(c,X((x0+x1)/2),Z((z0+z1)/2),clamp(Math.max(x1-x0,z1-z0)/2*u+3,6,14));},
    // whoever leads, in pixels from the middle: how far ahead the tip is, how wide each side, and how far behind the back
    arrow(x,z,turn,tip,side,back){c.save();c.translate(X(x),Z(z));c.rotate(turn);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-tip);c.lineTo(side,back);c.lineTo(-side,back);c.fill();c.restore();}};
}
function circle(c,x,y,r){for(const[col,w]of[['#05070f',4.5],['#ffe95c',2]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(clamp(x,r+1.5,110.5-r),clamp(y,r+1.5,110.5-r),r,0,TAU);c.stroke();}}
