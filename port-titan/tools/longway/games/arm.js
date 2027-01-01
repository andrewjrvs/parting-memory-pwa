PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,foe=S.foe||'Them';let n,t,on,hit,done,mine;
  function start(){n=0;t=0;on=0;hit=0;done=false;mine=0;B.taps.length=0;B.say('Tap when the ring closes',3);}
  function frame(dt){
    B.t+=dt;g.clearRect(0,0,B.w,B.h);g.fillStyle='rgba(8,10,14,.72)';g.fillRect(0,0,B.w,B.h);const beat=Math.max(.72,1.25-mine*.03),x=B.w/2,y=B.h*.62;
    if(!done){t+=dt;on=t/beat%1;n-=dt*(.055+.012*(S.hard||3))*(n>-.8?1:0);hit=Math.max(0,hit-dt*3);
      for(;B.taps.length;B.taps.pop()){const k=on,good=k>.72||k<.07;mine++;if(good){n+=.13;hit=1;kit.tone('sine',200+n*120,320+n*160,.12,.2);}else{n-=.05;kit.tone('square',110,80,.1,.08);}}
      if(n>=1){done=true;kit.end({won:true,title:'Down',text:''});}}
    // the two arms, leaning as they go
    g.save();g.translate(x,B.h*.42);g.fillStyle='#3a2a1e';g.fillRect(-B.w*.4,40,B.w*.8,14);g.rotate(Math.max(-1.1,Math.min(1.1,-n*1.1)));for(const[d,c]of[[-1,'#c9a080'],[1,'#5f86c8']]){g.strokeStyle=c;g.lineWidth=30;g.lineCap='round';g.beginPath();g.moveTo(d*B.w*.18,40);g.lineTo(d*6,-70);g.stroke();}g.fillStyle='#d8b494';g.beginPath();g.arc(0,-76,25+hit*4,0,7);g.fill();g.restore();
    g.lineWidth=5;g.strokeStyle=on>.72||on<.07?'#ffd070':'#6a8290';g.beginPath();g.arc(x,y,34+70*(1-on),0,7);g.stroke();g.fillStyle='#ffd070';g.globalAlpha=.25+hit*.6;g.beginPath();g.arc(x,y,30,0,7);g.fill();g.globalAlpha=1;
    B.text('You',x-B.w*.3,B.h*.8,17);B.text(foe,x+B.w*.3,B.h*.8,17,'#a8c4f0');B.saying(dt);kit.render(dt);
  }
  return{start,frame,key:B.key};
});
