// The long table. Each of them wants one thing, and holds up a bowl for it. shake: how far your hands wander. n: how many to feed.
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,N=S.n||18,K=[['Soup','#d8893a'],['Bread','#d9b878'],['Tea','#8a5a38'],['Nothing','#6a8290']],L=String(S.lines||'').split('|').filter(Boolean);let q,fed,t,done,wob,cold;
  const one=()=>{const r=Math.random();return{w:r<.5?0:r<.75?1:r<.92?2:3,t:0,c:['#7f9fd8','#e0b090','#7fb870','#e8cf80','#c98a4a','#c8703a'][Math.floor(Math.random()*6)],o:1};};
  function start(){q=[one()];fed=0;t=0;done=false;wob=0;cold=0;B.taps.length=0;B.say('Give them what they are holding out for',4);}
  const spot=i=>[B.w*(i+.5)/4+Math.sin(B.t*7+i*2)*wob,B.h*.84+Math.cos(B.t*9+i)*wob*.6];
  function frame(dt){
    B.t+=dt;g.fillStyle='#1c130d';g.fillRect(0,0,B.w,B.h);const k=g.createRadialGradient(B.w/2,B.h*.4,20,B.w/2,B.h*.4,B.h*.6);k.addColorStop(0,'rgba(255,170,80,.3)');k.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=k;g.fillRect(0,0,B.w,B.h);
    if(!done){t+=dt;wob+=((S.shake||0)*(1-.5*fed/N)*3*(.6+.4*Math.sin(t*.7))-wob)*dt;if(q.length<5&&Math.random()<dt*(.5+fed*.03)&&fed+q.length<N)q.push(one());if(!q.length&&fed<N)q.push(one());q.forEach(p=>{p.t+=dt;});
      for(;B.taps.length;){const[x,y]=B.taps.shift();for(let i=0;i<4;i++){const s=spot(i);if(Math.hypot(x-s[0],y-s[1])<Math.min(54,B.w*.13)&&q.length){if(q[0].w===i){q.shift();fed++;kit.tone('sine',330+fed*9,440+fed*9,.12,.16);if(L.length&&fed%Math.max(1,Math.floor(N/(L.length+1)))===0)B.say(L.shift(),4);}else{cold++;q[0].t+=3;kit.tone('square',150,110,.1,.07);}break;}}}
      if(fed>=N){done=true;kit.end({won:cold<N/3,title:N+' bowls',text:cold<3?'And they came back empty.':'Some of it went on the floor. Nobody said so.'});}}
    g.fillStyle='#4a3322';g.fillRect(0,B.h*.62,B.w,B.h*.05);q.slice(0,5).reverse().forEach((p,r)=>{const i=Math.min(5,q.length)-1-r,x=B.w*(.5+i*.17*(i%2?-1:1)*.9),s=i?.62:1,y=B.h*(i?.44:.5);g.globalAlpha=i?.55:1;g.fillStyle=p.c;g.beginPath();g.arc(x,y-46*s,24*s,0,7);g.fill();g.fillStyle='#34404c';g.fillRect(x-34*s,y-22*s,68*s,74*s);if(!i){g.fillStyle='#f4ead8';g.beginPath();g.arc(x+74,y-76,38,0,7);g.fill();B.text(K[p.w][0],x+74,y-76,15,'#3a2616');if(p.t>6)B.text('...',x,y-84,24,'#ffb0a0');}g.globalAlpha=1;});
    for(let i=0;i<4;i++){const[x,y]=spot(i);g.fillStyle=K[i][1];g.beginPath();g.arc(x,y,Math.min(44,B.w*.11),0,7);g.fill();B.text(K[i][0],x,y,15,'#fff');}B.text(fed+' of '+N,B.w/2,B.h*.95,16,'#c8b898');B.saying(dt);kit.render(dt);
  }
  return{start,frame,key:B.key};
});
