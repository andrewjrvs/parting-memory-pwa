// Breathing. A ring of light grows and shrinks, and your own breath is the glow inside it: hold to fill it, let go to empty it. A breath counts when you held for most of the
// "in" and let go for most of the "out", and nothing is ever taken away, so it can't be lost. breaths: how many. shake: how far the ring wanders. lines: what goes through your head.
PT_MINIGAME(kit=>{
  const B=board(kit),g=B.g,S=kit.settings,need=S.breaths||6,L=String(S.lines||'').split('|').filter(Boolean),IN=3.4,OUT=4.6,R=2.5;let t,good,miss,held,free,mine,k0,left;
  const WORDS=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
  function start(){t=-3;good=miss=held=free=mine=0;k0=-1;left=L.slice();B.begin();B.say('Breathe with the ring',3.4);}
  // the share of a breath that has to be right. Whoever finds it hard gets more room.
  const part=()=>Math.max(.3,.55-miss*.05);
  function breath(){
    if(held>=1&&free>=1){good++;kit.tone('sine',262+good*18,392+good*18,.8,.12);if(good>=need){B.finish('All '+(WORDS[need]||need)+' breaths');[330,440,554].forEach((f,i)=>kit.tone('sine',f,f,1.6+i*.3,.09));}else if(left.length)B.say(left.shift(),5.4);}
    else{miss++;B.say(held<1?'Press and hold while the ring grows':'Let go while the ring shrinks',4);}
    held=free=0;
  }
  function frame(dt){
    dt=Math.min(dt,.05);B.t+=dt;if(!B.over)t+=dt;const c=(t%(IN+OUT)+IN+OUT)%(IN+OUT),n=Math.floor(t/(IN+OUT)),on=t>0&&!B.over,up=t>0&&c<IN,ok=B.down===up;
    if(n!==k0&&t>0&&!B.over){if(k0>=0)breath();k0=n;}
    if(on){if(up&&B.down)held=Math.min(1,held+dt/IN/part());if(!up&&!B.down&&held>=1)free=Math.min(1,free+dt/OUT/part());}
    const size=up?Math.sin(c/IN*Math.PI/2):t>0?Math.cos((c-IN)/OUT*Math.PI/2):0;
    mine=B.over?mine+(.55-mine)*Math.min(1,dt*1.5):Math.max(0,Math.min(1,mine+(B.down?dt/IN:-dt/OUT)*1.15+(ok&&t>0?(size-mine)*dt*2.5:0)));
    const calm=B.over?0:1-good/need,sh=(S.shake||4)*calm,x=B.w/2+(Math.sin(B.t*13)+Math.sin(B.t*29+1)*.6)*sh*.45,y=B.h*.54+(Math.cos(B.t*17)+Math.sin(B.t*31)*.6)*sh*.45,r0=Math.min(B.w,B.h)*.13,ring=r0*(1+(R-1)*(B.over?mine:size)),r=r0*(1+(R-1)*mine);
    B.sea(S.warm?'#050710':'#01040a',S.warm?'#2a1c0c':'#052430',B.t*4);
    const warm=B.over||ok&&t>0,q=g.createRadialGradient(x,y,r*.1,x,y,r);q.addColorStop(0,warm?'rgba(255,222,160,.95)':'rgba(120,170,190,.6)');q.addColorStop(.75,warm?'rgba(255,190,100,.5)':'rgba(70,130,155,.35)');q.addColorStop(1,warm?'rgba(255,170,80,.12)':'rgba(60,120,150,.1)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();
    g.lineWidth=5;g.strokeStyle=warm?'#ffe2ae':'#9fd6e6';g.beginPath();g.arc(x,y,ring,0,7);g.stroke();
    if(!B.over){B.text(t<=0?'Ready':up?'In':'Out',x,y,26,warm?'#3a2408':'#eefaff');const foot=B.h*.54+r0*R+46;B.text(t<=0?'Use one finger, anywhere':up?'Press and hold':'Let go',B.w/2,foot,20,ok||t<=0?'#ffe2ae':'#ffffff');}
    // one light for each breath. The one you are on fills up as you go.
    const gap=Math.min(34,(B.w-50)/need),ly=B.h*.88;for(let i=0;i<need;i++){const lx=B.w/2+(i-(need-1)/2)*gap,f=i<good?1:i===good?(held+free)/2:0;g.strokeStyle=i<=good?'#ffd58a':'rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(lx,ly,9,0,7);g.stroke();if(f){g.globalAlpha=f<1?.75:1;g.fillStyle='#ffd58a';g.beginPath();g.arc(lx,ly,9*Math.sqrt(f),0,7);g.fill();g.globalAlpha=1;}}
    B.text(good+' of '+need,B.w/2,ly+30,16,'#d8ccb0');B.saying(dt);B.ending(dt);kit.render(dt);
  }
  return{start,frame,key:B.key};
});
