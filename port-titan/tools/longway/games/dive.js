// Down a rope, or up one. mode: down or up. deep: how far, in fathoms. stops: where you have to wait on the way up, as 300/12|200/15, with seconds. who: somebody for each stop. lines: for the way.
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,up=S.mode==='up',deep=S.deep||300,stops=String(S.stops||'').split('|').filter(Boolean).map(s=>s.split('/').map(Number)),who=String(S.who||'').split('|'),L=String(S.lines||'').split('|').filter(Boolean);let d,v,hurt,ill,i,wait_,done,step_;
  function start(){d=up?deep:0;v=0;hurt=0;ill=0;i=0;wait_=0;done=false;B.begin();step_=L.length?deep/(L.length+.4):1e9;B.say(up?'Hold to climb. Keep it slow, and stop where the rope is marked':'Hold to go down. Breathe out when your ears hurt: let go',5.5);B.left=L.slice();}
  function frame(dt){
    B.t+=dt;const k=d/Math.max(300,deep),c=a=>Math.round(a*(1-k));B.sea('rgb('+c(18)+','+c(96)+','+c(120)+')','rgb('+c(6)+','+c(44)+','+c(62)+')',-d*9);const st=stops[i],x=B.w/2,y=B.h*.52;let held=false;
    if(!done){ill=Math.max(0,ill-dt);const want=ill?(up?0:-.35):B.down?(up?-1:1):0,max=up?15:17;v+=(want*max-v)*Math.min(1,dt*1.1);if(up&&!B.down)v+=(-1.2-v)*dt*.4;
      if(up&&st&&Math.abs(d-st[0])<5){held=true;wait_+=dt;if(!B.down)v*=1-Math.min(1,dt*5);if(wait_>=st[1]){i++;wait_=0;kit.tone('sine',392,523,.4,.18);B.say(who[i]?who[i]+' has the rope':'Nobody has the rope',3);}}
      if(up&&st&&d<st[0]-5){hurt+=dt*.25;v=Math.max(v,4);if(Math.random()<dt*2)kit.noise(.1,.1,300);}
      d=Math.max(0,Math.min(deep,d+v*dt));const fast=up?Math.max(0,-v-9.5)*.05:Math.max(0,v-13)*.06;hurt=Math.max(0,hurt+(fast||(B.down&&!ill?-.05:-.22))*dt);
      if(hurt>1){hurt=.95;v=0;ill=4;kit.noise(.3,.3,200);B.say(up?'Too fast. Your bones are fizzing. Wait':'Your ears. Wait, and swallow',3);}
      const gone=up?deep-d:d;if(B.left.length&&gone>step_*(L.length-B.left.length+.5))B.say(B.left.shift(),5);
      if(up?d<=.5&&i>=stops.length:d>=deep-.5){done=true;kit.tone('sine',262,392,.8,.16);B.finish(up?'You\'re at the surface':'You\'re at the bottom');}
      if(Math.floor(B.t/2.6)!==Math.floor((B.t-dt)/2.6))kit.noise(.5,.06,900);}
    if(S.white&&!up)B.whale(x+Math.sin(B.t*.12)*B.w*.5,B.h*.8,2.2,'#ffffff');
    else{B.whale(((B.t*26)%(B.w+500))-250,B.h*.3+Math.sin(B.t*.2)*40,1.1,'#9fe4ff',-1);B.whale(B.w+250-((B.t*17+300)%(B.w+500)),B.h*.78,1.7,'#bff0c0');}
    // the rope, its marks, and you
    g.strokeStyle='#b89a68';g.lineWidth=3;g.beginPath();g.moveTo(x+26,0);g.lineTo(x+26,B.h);g.stroke();stops.forEach((s,j)=>{const sy=y+(s[0]-d)*9;if(sy<-20||sy>B.h+20)return;g.fillStyle=j<i?'#4a6a50':'#ffb454';g.fillRect(x+12,sy-4,28,8);B.text(s[0]+(who[j]?' · '+who[j]:''),x+48,sy,15,'#ffd9a0',undefined,'left');});
    const q=g.createRadialGradient(x,y,8,x,y,130);q.addColorStop(0,'rgba(255,230,170,.34)');q.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,130,0,7);g.fill();g.fillStyle='#c8893a';g.beginPath();g.arc(x,y-22,15,0,7);g.fill();g.fillStyle='#0b2028';g.beginPath();g.arc(x,y-22,8,0,7);g.fill();g.fillStyle='#8a5f2c';g.fillRect(x-13,y-8,26,30);g.fillRect(x-12,y+20,9,18+Math.sin(B.t*3)*3);g.fillRect(x+3,y+20,9,18-Math.sin(B.t*3)*3);
    B.text(Math.round(d)+' fathoms',x,B.h*.9,20);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-80,B.h*.94,160,6);g.fillStyle=hurt>.6?'#ff6a4a':'#8fe4ff';g.fillRect(x-80,B.h*.94,160*Math.min(1,hurt),6);B.text(up?'Too fast':'Your ears',x,B.h*.94+20,13,hurt>.6?'#ff9a80':'#b8ccd4');if(held)B.text('Wait. '+Math.max(0,Math.ceil(st[1]-wait_)),x,y-70,26,'#ffd9a0');
    if(hurt>.5){g.fillStyle='rgba(255,60,30,'+(hurt-.5)*.4+')';g.fillRect(0,0,B.w,B.h);}B.saying(dt);B.ending(dt);kit.render(dt);
  }
  return{start,frame,key:B.key};
});
