// What the mini-games of The Long Way Up share: a canvas over the whole screen, and words on it. tools/longway/extra.py puts this in front of each of them.
const board=kit=>{
  const c=document.createElement('canvas'),g=c.getContext('2d'),B={g,w:0,h:0,t:0,down:false,x:0,y:0,taps:[],words:[]};c.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;pointer-events:auto';kit.ui.append(c);
  const size=()=>{const r=Math.min(2,devicePixelRatio||1);B.w=innerWidth;B.h=innerHeight;c.width=B.w*r;c.height=B.h*r;g.setTransform(r,0,0,r,0,0);};size();addEventListener('resize',size);
  const at=e=>{B.x=e.clientX;B.y=e.clientY;};c.onpointerdown=e=>{at(e);B.down=true;B.taps.push([B.x,B.y]);};c.onpointermove=at;c.onpointerup=c.onpointercancel=()=>{B.down=false;};
  B.key=e=>{if(e.code==='Space'||e.code==='Enter'){if(e.type==='keyup')B.down=false;else if(!e.repeat){B.down=true;B.x=B.w/2;B.y=B.h*.6;B.taps.push([B.x,B.y]);}return true;}};addEventListener('keyup',B.key);
  B.text=(t,x,y,px,col='#e9f4f8',font='system-ui,sans-serif',al='center',wide=B.w-40)=>{g.font=(px>22?'600 ':'')+px+'px '+font;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';const out=[];let l='';for(const w of String(t).split(' ')){if(g.measureText(l+' '+w).width>wide&&l){out.push(l);l=w;}else l=l?l+' '+w:w;}out.push(l);out.forEach((s,i)=>g.fillText(s,x,y+(i-(out.length-1)/2)*px*1.35));};
  B.say=(t,s=4)=>{B.words=[t,s,s];};
  B.saying=dt=>{const[t,l,s]=B.words;if(!t||l<=0)return;B.words[1]-=dt;g.globalAlpha=Math.min(1,l*1.4,(s-l)*2);B.text(t,B.w/2,B.h*.2,19,'#dfeaf0','Georgia,serif');g.globalAlpha=1;};
  // How every one of these games ends: a few words that say how it went, and then the dark. The step has "single", so the story goes on from there.
  B.begin=()=>{B.over=null;B.words=[];B.taps.length=0;};
  B.finish=(t,won=true)=>{if(!B.over){B.over={t,won,s:0};B.words=[];}};
  B.ending=dt=>{const o=B.over;if(!o||!o.t)return;o.s+=dt;const a=n=>Math.max(0,Math.min(1,n)),y=B.h*.24;g.globalAlpha=a(o.s*2);g.fillStyle='rgba(4,8,12,.72)';g.fillRect(0,y-38,B.w,76);B.text(o.t,B.w/2,y,26,'#ffe2ae','Georgia,serif');g.globalAlpha=a((o.s-2.2)/.9);g.fillStyle='#000';g.fillRect(0,0,B.w,B.h);g.globalAlpha=1;if(o.s>3.2){const won=o.won;o.t='';kit.end({won,title:'',text:''});}};
  // the sea, and lights in it
  const dust=[...Array(70)].map(()=>[Math.random(),Math.random(),.4+Math.random()*1.6]);
  B.sea=(top,low,drift=0)=>{const k=g.createLinearGradient(0,0,0,B.h);k.addColorStop(0,top);k.addColorStop(1,low);g.fillStyle=k;g.fillRect(0,0,B.w,B.h);g.fillStyle='rgba(200,240,255,.35)';for(const d of dust){const y=((d[1]*B.h-drift*d[2])%B.h+B.h)%B.h;g.fillRect(d[0]*B.w+Math.sin(B.t*.3+d[1]*9)*6,y,d[2],d[2]);}};
  B.whale=(x,y,s,col,dir=1)=>{g.save();g.translate(x,y);g.scale(s*dir,s);g.fillStyle='rgba(20,60,76,.92)';g.beginPath();g.moveTo(-100,0);g.bezierCurveTo(-90,-34,-20,-40,30,-20);g.bezierCurveTo(60,-10,84,-4,104,-14+Math.sin(B.t*2)*8);g.lineTo(98,0);g.lineTo(106,14+Math.sin(B.t*2)*8);g.bezierCurveTo(80,8,40,20,0,26);g.bezierCurveTo(-50,30,-96,22,-100,0);g.fill();for(let i=0;i<8;i++){const a=.5+.5*Math.sin(B.t*1.6-i*.7);g.fillStyle=col;g.globalAlpha=.3+.6*a;g.beginPath();g.arc(-76+i*20,-4+i*.5,4.6-i*.3,0,7);g.fill();}g.restore();g.globalAlpha=1;};
  return B;
};
