// Hold while the ring grows, and let go while it shrinks. It is only breathing. breaths: how many. shake: how hard it is to see. lines: what goes through your head.
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,need=S.breaths||6,L=String(S.lines||'').split('|').filter(Boolean),IN=3.4,OUT=4.6;let t,good,miss,calm,done,k0;
  function start(){t=-1.5;good=0;miss=0;calm=0;done=false;k0=-1;B.say('Hold as it grows. Let go as it shrinks',4.5);}
  function frame(dt){
    B.t+=dt;const sh=(S.shake||4)*(1-good/need);B.sea('#01040a',S.warm?'#1c1408':'#052430',t*4);
    if(!done){t+=dt;const c=(t%(IN+OUT)+IN+OUT)%(IN+OUT),n=Math.floor(t/(IN+OUT)),up=c<IN;if(t>0){const ok=B.down===up;calm+=((ok?1:-1)*dt)/(IN+OUT);if(!ok&&c%4>.45&&Math.random()<dt*3)kit.noise(.05,.03,500);}
      if(n!==k0&&t>0){if(k0>=0){if(calm>.35){good++;kit.tone('sine',262+good*18,392+good*18,.8,.12);if(L.length)B.say(L.shift(),5.4);}else{miss++;B.say(miss%2?'Again. From the top':'It doesn\'t matter. Again',3);}}k0=n;calm=0;if(good>=need||miss>need+4){done=true;kit.end({won:true,title:S.title||'Still here',text:''});}}
      const r0=Math.min(B.w,B.h)*.13,r=r0*(1+1.5*(up?Math.sin(c/IN*Math.PI/2):Math.cos((c-IN)/OUT*Math.PI/2))),x=B.w/2+(Math.random()-.5)*sh,y=B.h*.56+(Math.random()-.5)*sh,q=g.createRadialGradient(x,y,r*.1,x,y,r);q.addColorStop(0,B.down?'rgba(190,240,255,.85)':'rgba(90,150,170,.5)');q.addColorStop(1,'rgba(60,140,170,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle=B.down===up?'#bff4ff':'#8a5a50';g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,7);g.stroke();B.text(up?'In':'Out',x,y,22,'#04222c');
      for(let i=0;i<need;i++){g.fillStyle=i<good?'#ffd58a':'rgba(255,255,255,.16)';g.beginPath();g.arc(B.w/2+(i-(need-1)/2)*20,B.h*.88,5,0,7);g.fill();}}
    B.saying(dt);kit.render(dt);
  }
  return{start,frame,key:B.key};
});
