// Keep her on her heading, and keep your eyes open. Nobody has ever managed it, and that is the point of it.
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,L=String(kit.settings.lines||'').split('|').filter(Boolean);let t,lid,drift,push,next,clock,done,shut;
  function start(){t=0;lid=0;drift=0;push=.1;next=3;clock=0;shut=0;done=false;B.taps.length=0;B.say('Hold left or right to steer. Tap to keep your eyes open',5);}
  function frame(dt){
    B.t+=dt;B.sea('#01060b','#06303e',t*6);const cx=B.w/2,cy=B.h*.5;
    if(!done){t+=dt;clock+=dt*(1+lid*14);push+=(Math.random()-.5)*dt*1.4;push=Math.max(-.5,Math.min(.5,push));drift+=push*dt*.5;if(B.down)drift+=(B.x>cx?1:-1)*dt*.45;drift=Math.max(-1,Math.min(1,drift));
      for(;B.taps.length;B.taps.pop()){lid=Math.max(0,lid-Math.max(.05,.55-t*.0075));}
      lid=Math.min(1,lid+dt*(.05+t*.0052));if((next-=dt)<0&&L.length){B.say(L.shift(),4.4);next=6.5;}
      if(lid>=1){shut+=dt;if(t>34&&shut>1.1){done=true;kit.end({won:false,title:'',text:''});}else if(t<=34&&shut>.5){lid=.5;shut=0;clock+=240;kit.tone('sine',90,60,.3,.2);}}else shut=0;
      if(Math.floor(t*1.1)!==Math.floor((t-dt)*1.1))kit.tone('sine',62,54,.12,.1);}
    B.whale(cx+Math.sin(t*.13)*B.w*.5,B.h*.72,.9,'#9fe4ff');
    // the wheelhouse: a window, the compass and the clock
    g.strokeStyle='#4a3a2a';g.lineWidth=26;g.strokeRect(0,0,B.w,B.h);g.fillStyle='#2c2118';g.fillRect(0,B.h*.78,B.w,B.h*.22);g.fillStyle='#0b1a20';g.beginPath();g.arc(cx,B.h*.9,54,0,7);g.fill();g.save();g.translate(cx,B.h*.9);g.rotate(drift*1.3);g.fillStyle='#ffb454';g.beginPath();g.moveTo(0,-46);g.lineTo(7,8);g.lineTo(-7,8);g.fill();g.restore();g.strokeStyle='#7dffa8';g.lineWidth=4;g.beginPath();g.arc(cx,B.h*.9,54,-1.9,-1.25);g.stroke();
    const m=Math.floor(clock),h=2+Math.floor(m/60);B.text(h+':'+String(m%60).padStart(2,'0')+' in the morning',cx,B.h*.81,15,'#c8b898');B.saying(dt);
    const k=Math.min(1,lid)*B.h*.53;g.fillStyle='#000';g.beginPath();g.moveTo(0,0);g.lineTo(B.w,0);g.lineTo(B.w,k*.8);g.quadraticCurveTo(cx,k*1.2,0,k*.8);g.fill();g.beginPath();g.moveTo(0,B.h);g.lineTo(B.w,B.h);g.lineTo(B.w,B.h-k*.8);g.quadraticCurveTo(cx,B.h-k*1.2,0,B.h-k*.8);g.fill();kit.render(dt);
  }
  return{start,frame,key:B.key};
});
