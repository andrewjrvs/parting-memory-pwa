// Two games in one. Arm-wrestling: tap when the ring closes. With mash=1 in the settings: tap as fast as you can, to lift or turn something heavy (art=hatch or art=wheel).
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,foe=S.foe||'Them',mash=!!S.mash,hard=S.hard||3;let n,t,on,hit,done,mine,all,last;
  function start(){n=0;t=0;on=0;hit=0;done=false;mine=0;all=0;last=-9;B.begin();B.say(mash?'Tap anywhere, as fast as you can':'Tap when the ring closes',mash?4:3);}
  function arms(x){g.save();g.translate(x,B.h*.42);g.fillStyle='#3a2a1e';g.fillRect(-B.w*.4,40,B.w*.8,14);g.rotate(Math.max(-1.1,Math.min(1.1,n*1.1)));for(const[d,c]of[[-1,'#c9a080'],[1,'#5f86c8']]){g.strokeStyle=c;g.lineWidth=30;g.lineCap='round';g.beginPath();g.moveTo(d*B.w*.18,40);g.lineTo(d*6,-70);g.stroke();}g.fillStyle='#d8b494';g.beginPath();g.arc(0,-76,25+hit*4,0,7);g.fill();g.restore();}
  // a steel lid that comes up, with light under it, and two hands on the edge
  function hatch(x){const w=Math.min(300,B.w*.74),y=B.h*.5,up=n*B.h*.17+hit*4;g.fillStyle='#10161c';g.fillRect(x-w/2,y-8,w,26);g.fillStyle='rgba(255,214,140,'+(.25+n*.6)+')';g.fillRect(x-w/2+8,y+8-up,w-16,up);g.fillStyle='#4c5a66';g.fillRect(x-w/2-16,y+10,w+32,20);
    g.fillStyle='#7c8b98';g.fillRect(x-w/2,y-34-up,w,42);g.fillStyle='#9fb0bd';g.fillRect(x-w/2,y-34-up,w,7);g.fillStyle='#39444e';for(let i=0;i<7;i++){g.beginPath();g.arc(x-w/2+18+i*(w-36)/6,y-13-up,4.5,0,7);g.fill();}
    g.fillStyle='#d8b494';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*w*.24,y+8-up,24,12,0,0,7);g.fill();g.fillStyle='#c9a080';g.fillRect(x+d*w*.24-13,y+12-up,26,B.h*.1+up);g.fillStyle='#d8b494';}}
  function wheel(x){const r=Math.min(130,B.w*.3);g.save();g.translate(x,B.h*.4);g.rotate(n*Math.PI*1.5+(hit-.5)*.05);g.strokeStyle='#8a5c36';g.lineCap='round';g.lineWidth=12;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*r*1.28,Math.sin(a)*r*1.28);g.stroke();}g.strokeStyle='#a87448';g.lineWidth=20;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.fillStyle='#d8a860';g.beginPath();g.arc(0,0,24,0,7);g.fill();g.fillStyle='#ffd070';g.beginPath();g.arc(0,-r,8,0,7);g.fill();g.restore();}
  function frame(dt){
    B.t+=dt;all+=dt;g.clearRect(0,0,B.w,B.h);g.fillStyle='rgba(8,10,14,.72)';g.fillRect(0,0,B.w,B.h);const x=B.w/2,y=B.h*.64,beat=Math.max(.75,1.15-mine*.02);
    // whoever holds on long enough finds it a little easier, so that nobody is stuck here
    const ease=Math.max(.15,1-Math.max(0,all-8)/20);
    if(!done){t+=dt;hit=Math.max(0,hit-dt*(mash?7:3));
      if(mash){n=Math.max(0,n-dt*(.06+.04*hard)*ease);for(;B.taps.length;B.taps.pop()){n+=.06;hit=1;kit.tone('sine',150+n*160,210+n*200,.07,.12);}}
      else{on=t/beat%1;n-=dt*(.04+.01*hard)*ease;
        for(;B.taps.length;B.taps.pop()){const k=on,good=(k>.64||k<.14)&&t-last>beat*.6;mine++;if(good){last=t;n+=.17;hit=1;kit.tone('sine',200+n*120,320+n*160,.12,.2);}else{n-=.1*ease;if(mine%8===0)B.say('One tap, when the ring is small',3);kit.tone('square',110,80,.1,.08);}}}
      n=Math.max(-.8,Math.min(1,n));if(n>=1){done=true;kit.tone('sine',330,495,.5,.2);B.finish(mash?S.art==='wheel'?'She\'s holding':'It\'s open':'You win');}}
    (mash?S.art==='wheel'?wheel:hatch:arms)(x);
    if(mash){const w=B.w*.7;g.fillStyle='#26323c';g.fillRect(x-w/2,y+46,w,14);g.fillStyle='#ffd070';g.fillRect(x-w/2,y+46,w*n,14);g.globalAlpha=.3+hit*.6;g.beginPath();g.arc(x,y-8,30+hit*12,0,7);g.fill();g.globalAlpha=1;B.text('Tap',x,y-8,18,'#10161c');B.text(foe,x,y+84,17,'#a8c4f0');}
    else{const near=on>.64||on<.14;g.lineWidth=5;g.strokeStyle=near?'#ffd070':'#6a8290';g.beginPath();g.arc(x,y,34+70*(1-on),0,7);g.stroke();g.fillStyle='#ffd070';g.globalAlpha=.25+hit*.6;g.beginPath();g.arc(x,y,30,0,7);g.fill();g.globalAlpha=1;B.text('You',x-B.w*.3,B.h*.8,17);B.text(foe,x+B.w*.3,B.h*.8,17,'#a8c4f0');}
    B.saying(dt);B.ending(dt);kit.render(dt);
  }
  return{start,frame,key:B.key};
});
