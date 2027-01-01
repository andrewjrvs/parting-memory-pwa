// The night watch. Steer between the lamps, and tap when your eyes start to close. After the last of them the eyes close by themselves, without a word, and the story goes on
// from there: the step has "single", so that no screen about winning or losing comes in between. Too many misses, and a tap starts it again.
PT_MINIGAME(kit=>{
  const LEVELS={gentle:{wide:2.9,misses:5,sleepy:.075,speed:9},normal:{wide:2.4,misses:4,sleepy:.1,speed:10},hard:{wide:1.5,misses:2,sleepy:.15,speed:14}};
  const V=LEVELS[kit.settings.level]||LEVELS.normal,COUNT=12,GAP=34,TURN=5,NEAR=2;
  const B=board(kit),g=B.g,L=String(kit.settings.lines||'').split('|').filter(Boolean),hands=new Map(),keys=new Set();
  let t,x,v,z,lid,slept,missed,passed,gates,ice,shake,flash,over,wheel,current,said;
  const c=g.canvas,again=()=>{if(over===2&&slept>.9){start();return true;}},side=e=>e.clientX<B.w/2?-1:1,open=n=>{if(!over)lid=Math.max(0,lid-n);},down=new Map();
  // a press opens the eyes a little, and a quick tap opens them a lot
  c.onpointerdown=e=>{if(again())return;hands.set(e.pointerId,side(e));down.set(e.pointerId,t);open(.06);};c.onpointermove=e=>{if(hands.has(e.pointerId))hands.set(e.pointerId,side(e));};c.onpointerup=c.onpointercancel=e=>{if(hands.delete(e.pointerId)&&t-down.get(e.pointerId)<.25)open(.26);};
  const KEYS={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
  const key=e=>{if(e.type!=='keyup'&&!e.repeat&&(KEYS[e.code]||e.code==='Space'||e.code==='Enter')&&again())return true;if(KEYS[e.code]){if(e.type==='keyup')keys.delete(KEYS[e.code]);else{if(!e.repeat)open(.06);keys.add(KEYS[e.code]);}return true;}if(e.code==='Space'){if(e.type!=='keyup'&&!e.repeat)open(.32);return true;}};addEventListener('keyup',key);
  function start(){
    t=x=v=z=lid=slept=missed=passed=shake=flash=over=wheel=current=said=0;hands.clear();keys.clear();gates=[];ice=[];
    let at=0;for(let i=0;i<COUNT;i++){if(i){let to;do to=Math.random()*12-6;while(Math.abs(to-at)<2||Math.abs(to-at)>6);at=to;}gates.push({x:at,z:44+i*GAP,ok:null});}
    for(let i=0;i<46;i++)ice.push({x:(i%2?1:-1)*(12+Math.random()*16),z:Math.random()*(60+COUNT*GAP),r:.8+Math.random()*1.8,up:Math.random()<.5,tall:3+Math.random()*5});
    B.say('Hold left or right to steer between the lamps',4);
  }
  function miss(say){missed++;shake=.5;flash=.35;kit.tone('sawtooth',110,40,.4,.22);B.say(say,1.8);if(missed>V.misses)finish(false);}
  function finish(won){over=won?1:2;B.words=[];slept=0;}
  function play(dt){
    t+=dt;z+=V.speed*dt;current+=(Math.random()-.5)*dt*3;current=Math.max(-.7,Math.min(.7,current));
    let turn=0;for(const s of hands.values())turn+=s;for(const s of keys)turn+=s;turn=Math.sign(turn);
    v+=(turn*TURN-v)*Math.min(1,dt*(turn?5:8));x=Math.max(-10,Math.min(10,x+(v+current)*dt));wheel+=(v/TURN*1.5-wheel)*Math.min(1,dt*7);
    lid=Math.min(1,lid+dt*V.sleepy*(1+t/45)*(t<4?.3:1));
    if(lid>=1){if((slept+=dt)>.9){lid=.3;slept=0;miss('You were asleep. Tap when your eyes close');}}else slept=0;
    gates.forEach((o,i)=>{if(o.ok===null&&!over&&o.z-z<=NEAR){o.ok=Math.abs(x-o.x)<=V.wide;if(o.ok){passed++;kit.tone('sine',660+passed*22,660+passed*22,.22,.14);if(i===1)B.say('Tap quickly when your eyes start to close',3.2);else if([2,4,6,8,9,10].includes(i)&&said<L.length)B.say(L[said++],3);}else miss('You missed the lamps');}});
    if(!over&&gates.every(o=>o.ok!==null))finish(true);
  }
  function frame(dt){
    dt=Math.min(dt,.05);B.t+=dt;shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);
    if(!over)play(dt);else{slept+=dt;if(over===1){z+=V.speed*dt*.5;v*=.95;wheel*=.95;lid=Math.min(1,lid+(slept>.6?dt*.42:0));if(slept>3.8){over=3;kit.end({won:true,title:'',text:''});}}}
    draw(dt);kit.render(dt);
  }
  function draw(dt){
    const cx=B.w/2,hy=B.h*.4,F=Math.min(B.w*.95,B.h*.62),X=(a,d)=>cx+(a-x)*F/d,Y=(b,d)=>hy-b*F/d;
    g.save();if(shake)g.translate((Math.random()-.5)*26*shake,(Math.random()-.5)*26*shake);
    B.sea('#021019','#07394a',t*5);g.save();g.translate(cx,hy);g.rotate(-v*.014);g.translate(-cx,-hy);
    const k=g.createRadialGradient(cx,hy,0,cx,hy,B.w*.8);k.addColorStop(0,'rgba(110,220,240,.30)');k.addColorStop(1,'rgba(110,220,240,0)');g.fillStyle=k;g.fillRect(-60,0,B.w+120,B.h);
    B.whale(cx+Math.sin(t*.13)*B.w*.42-x*3,hy*.72,.5,'#9fe4ff');
    const all=ice.map(o=>({...o,ice:1})).concat(gates).filter(o=>o.z-z>NEAR&&o.z-z<115).sort((a,b)=>b.z-a.z),next=gates.find(o=>o.ok===null);
    for(const o of all){const d=o.z-z,f=Math.max(0,Math.min(1,(115-d)/60));
      if(o.ice){const px=X(o.x,d),w=o.r*F/d,y0=o.up?Y(9,d):Y(-4,d),y1=o.up?Y(9-o.tall,d):Y(-4+o.tall,d);g.globalAlpha=f*.8;g.fillStyle='#1b5468';g.beginPath();g.moveTo(px-w,y0);g.lineTo(px+w,y0);g.lineTo(px+w*.15,y1);g.fill();g.fillStyle='#3d8ca0';g.beginPath();g.moveTo(px-w,y0);g.lineTo(px-w*.2,y0);g.lineTo(px+w*.15,y1);g.fill();continue;}
      const now=o===next,col=now?'#ffc46a':'#a9793c',l=X(o.x-V.wide,d),r=X(o.x+V.wide,d),y=Y(.4,d),foot=Y(-4,d),s=Math.max(2,.32*F/d);g.globalAlpha=f*(now?1:.55);
      g.strokeStyle='#14262c';g.lineWidth=Math.max(1,s*.3);for(const p of[l,r]){g.beginPath();g.moveTo(p,y);g.lineTo(p,foot);g.stroke();}
      if(now){g.globalAlpha=f*.16;g.fillStyle='#ffc46a';g.fillRect(l,y,r-l,foot-y);g.globalAlpha=f;}
      for(const p of[l,r]){const q=g.createRadialGradient(p,y,0,p,y,s*5);q.addColorStop(0,now?'rgba(255,196,106,.75)':'rgba(255,196,106,.3)');q.addColorStop(1,'rgba(255,196,106,0)');g.fillStyle=q;g.fillRect(p-s*5,y-s*5,s*10,s*10);g.fillStyle=col;g.beginPath();g.arc(p,y,s,0,7);g.fill();g.fillStyle='#fff3d8';g.beginPath();g.arc(p,y,s*.45,0,7);g.fill();}}
    g.globalAlpha=1;g.restore();
    // the eyelids
    if(lid>.01){const e=Math.pow(lid,1.15),top=hy*1.02*e,low=(B.h*.74-hy)*1.04*e,y=B.h*.74;g.fillStyle='#000';g.beginPath();g.moveTo(-30,-30);g.lineTo(B.w+30,-30);g.lineTo(B.w+30,top*.75);g.quadraticCurveTo(cx,top*1.25,-30,top*.75);g.fill();g.beginPath();g.moveTo(-30,y+30);g.lineTo(B.w+30,y+30);g.lineTo(B.w+30,y-low*.75);g.quadraticCurveTo(cx,y-low*1.25,-30,y-low*.75);g.fill();}
    // the wheelhouse: the sill, the wheel, and a compass that points at the next pair of lamps
    const sill=B.h*.74;g.fillStyle='#2c2118';g.fillRect(-30,sill,B.w+60,B.h-sill+30);g.fillStyle='#5b432c';g.fillRect(-30,sill,B.w+60,9);g.fillStyle='#171009';g.fillRect(-30,sill+9,B.w+60,3);g.fillStyle='#3d2d1e';g.fillRect(-30,-30,42,B.h+60);g.fillRect(B.w-12,-30,42,B.h+60);
    const R=Math.min(B.w*.31,B.h*.145),wy=Math.min(sill+R*1.02+22,B.h-R*.5);g.save();g.translate(cx,wy);g.rotate(wheel);g.strokeStyle='#8a6238';g.lineCap='round';for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.lineWidth=R*.09;g.beginPath();g.moveTo(0,-R*.3);g.lineTo(0,-R*1.02);g.stroke();}g.lineWidth=R*.15;g.strokeStyle='#a87a48';g.beginPath();g.arc(0,0,R*.74,0,7);g.stroke();g.strokeStyle='#d9a866';g.lineWidth=2;g.beginPath();g.arc(0,0,R*.8,0,7);g.stroke();g.restore();
    const q=R*.46;g.fillStyle='#07151a';g.beginPath();g.arc(cx,wy,q,0,7);g.fill();g.lineWidth=3;g.strokeStyle='#c9964f';g.stroke();
    if(next){const d=Math.max(5,next.z-z),off=next.x-x,fine=Math.abs(off)<=V.wide*.8,a=Math.max(-1.25,Math.min(1.25,Math.atan2(off,d*.45)));g.save();g.translate(cx,wy);g.rotate(a);g.fillStyle=fine?'#7dffa8':'#ffb454';g.beginPath();g.moveTo(0,-q*.86);g.lineTo(q*.2,q*.3);g.lineTo(-q*.2,q*.3);g.fill();g.restore();}
    for(const[s,on]of[[-1,v<-1],[1,v>1]]){const ax=cx+s*B.w*.39,w=13;g.fillStyle=on?'#ffc46a':'#7a5c3c';g.beginPath();g.moveTo(ax+s*w,wy);g.lineTo(ax-s*w*.6,wy-w*1.1);g.lineTo(ax-s*w*.6,wy+w*1.1);g.fill();}
    // how far it is, and how many misses are left
    g.globalAlpha=over===1?Math.max(0,1-slept*2):over===3?0:1;const y=74,step=Math.min(24,(B.w-60)/COUNT);gates.forEach((o,i)=>{const px=cx+(i-(COUNT-1)/2)*step;g.fillStyle=o.ok?'#ffc46a':o.ok===false?'#ff5a4a':'rgba(233,244,248,.28)';g.beginPath();g.arc(px,y,o===next?6:4.5,0,7);g.fill();});
    const left=V.misses-missed;B.text(left<0?'Off course':left===0?'No more misses':left===1?'You can miss 1 more':'You can miss '+left+' more',cx,y+22,14,left<1?'#ff8a7a':'#c8d6dc');g.globalAlpha=1;
    const[w,l,s]=B.words;if(w&&l>0){B.words[1]-=dt;g.globalAlpha=Math.min(1,l*1.4,(s-l)*4);B.text(w,cx,y+62,19,'#f2f7f9','Georgia,serif','center',B.w-70);g.globalAlpha=1;}
    if(over===2){g.fillStyle='rgba(1,8,12,'+Math.min(.7,slept)+')';g.fillRect(-30,-30,B.w+60,B.h+60);if(slept>.5){B.text('You went off course',cx,hy,24,'#f2f7f9','Georgia,serif');if(slept>.9)B.text('Tap to try again',cx,hy+38,17,'#ffc46a');}}
    if(over===1||over===3){g.fillStyle='rgba(0,0,0,'+Math.max(0,Math.min(1,(slept-2)/1.6))+')';g.fillRect(-30,-30,B.w+60,B.h+60);}
    if(flash){g.fillStyle='rgba(255,70,50,'+flash+')';g.fillRect(-30,-30,B.w+60,B.h+60);}
    g.restore();
  }
  return{start,frame,key};
});
