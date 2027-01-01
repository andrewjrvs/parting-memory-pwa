// A story's habit: something the captain takes that helps until it doesn't. Also crew who leave for a while, a page of plain text, and whales.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- the habit ----------
   "habit" on a story (stories.js explains the fields). It gives the captain one more button in every fight. run.habit is saved with the game:
   n: how often it was taken since the captain last stopped. The more often, the less it does, and the worse a fight goes without it.
   day: how many days since the last time, shown beside the level once the story's "clean" flag is on. slips: how often it was taken after that.
   Pressing it is never the end of the game. After "clean" it works as well as it ever did, the count goes back to day one, and the story's "slip" flag is turned on,
   so that somebody can notice. habitOver() is what makes the button glow, and "hold on" is the other thing to do at such a moment. */
const HABIT={tire:.085,sick:3,worst:5};
const habitNow=()=>run&&STORY&&STORY.habit&&cond(STORY.habit)?STORY.habit:null,habitRun=()=>run.habit||(run.habit={n:0,day:0,slips:0});
const habitClean=()=>{const H=STORY&&STORY.habit;return!!(H&&H.clean&&run.flags[H.clean]);};
// How much it does now, from 1 down to 0, and how much worse the captain is without it, in points.
const habitPower=()=>habitClean()?1:Math.max(0,1-habitRun().n*HABIT.tire),habitNeed=()=>habitClean()?0:Math.min(HABIT.worst,Math.floor(habitRun().n/HABIT.sick));
const captain=()=>party.find(h=>h.cap)||party[0];
function takeHabit(){
  const r=habitRun(),H=STORY.habit,p=habitPower();
  if(habitClean()){r.slips++;r.day=1;if(H.slip)run.flags[H.slip]=true;}else r.n++;
  return p;
}
// What a fight does to the captain's numbers: derive() adds h.edge to what they are.
const noEdge={mov:0,dmg:0,crit:0};
function habitStart(){for(const h of party)h.edge=null;const h=captain();if(!h)return;h.habit={taken:false,held:false};if(!habitNow())return;const n=habitNeed();if(n)h.edge={mov:n>2?-1:0,dmg:-n,crit:-.02*n};}
function habitEnd(){for(const h of party){h.edge=null;h.habit=null;}}
const habitUse=u=>!!(habitNow()&&u&&u.cap&&u.habit&&!u.habit.taken),habitHold=u=>!!(habitUse(u)&&habitClean()&&!u.habit.held&&habitOver(u));
const habitOver=u=>habitClean()&&(u.hp<u.max*.5||party.some(h=>h!==u&&h.hp<=0)||(fp?fp.foes:units).filter(e=>!e.dead&&!e.hero).length>=(fp?3:units.filter(e=>!e.dead&&e.hero).length+2));
function habitDose(u){
  const p=takeHabit(),n=Math.round(u.max*.6*p);u.habit.taken=true;u.hp=Math.min(u.max,u.hp+n);u.edge=p>.06?{mov:Math.round(2*p),dmg:Math.round(4*p),crit:.2*p}:null;derive(u);return{p,n};
}
async function habitTake(u){
  const H=STORY.habit,{p,n}=habitDose(u);tone('sine',330,660,.5,.16);tone('sine',495,990,.7,.1,.15);burst(u.g.position.x,1.4,u.g.position.z,H.tint,26,2,1);
  floatText(u,p>.06?(n?'+'+n+', and quiet':'Quiet'):'Steady again','heal');if(p>.3)for(const e of units)if(!e.hero&&!e.dead&&e.mov>1)e.mov--;drawParty();await wait(.6);
}
// Somebody's words, and what they are worth. H.calls: lines with conditions, the last one that fits is the newest. H.hold: the value that says how many hold the rope.
function habitWords(){const l=(STORY.habit.calls||[]).filter(c=>c&&c.text&&cond(c));return l.length?l[Math.floor(R()*l.length)]:{title:'You breathe out',text:'And then in. And then out'};}
function habitHeld(u){
  const d=VALUES.get(STORY.habit.hold),k=d?clamp((valueNow(d)-d.min)/(d.max-d.min),0,1):0,n=Math.round(u.max*(.12+.38*k)),w=habitWords();
  u.habit.held=true;u.hp=Math.min(u.max,u.hp+n);u.edge={mov:k>.6?1:0,dmg:1+Math.round(3*k),crit:.05+.1*k};derive(u);sfx.heal();toast(w.title||'',w.text,3200);return n;
}
// The step "habit": {"take": true} takes it in the story, {"day": 30} sets the count, {"n": 9} says how often it was taken, for an act that starts later.
function habitStep(s){
  const r=habitRun();if(s.take)takeHabit();if(Number.isFinite(s.n))r.n=Math.max(0,s.n|0);if(Number.isFinite(s.day))r.day=Math.max(0,s.day|0);if(Number.isFinite(s.more))r.day+=s.more|0;drawParty();
}
const habitDay=()=>habitClean()&&run.habit&&run.habit.day?' · Day '+run.habit.day:'';
// The buttons of a fight on the grid.
function habitButtons(u){
  const t=$('habitBtn'),o=$('holdBtn'),on=habitUse(u),H=STORY&&STORY.habit;t.hidden=!on;o.hidden=!habitHold(u);if(!on)return;
  t.textContent=H.name;t.style.setProperty('--h','#'+H.tint.toString(16).padStart(6,'0'));t.classList.toggle('glow',habitClean()?habitOver(u):habitNeed()>0);t.disabled=false;
}
$('habitBtn').onclick=async()=>{if(!myTurn()||!habitUse(cur))return;const u=cur;acting=true;clearHL();await habitTake(u);acting=false;refreshUI();};
$('holdBtn').onclick=async()=>{if(!myTurn()||!habitHold(cur))return;const u=cur;acting=true;clearHL();const n=habitHeld(u);await healed(u,'+'+n,.5);acting=false;refreshUI();};
// A captain who plays their own turns (a Holo) takes it by themselves while they have the habit, and never once they have stopped.
async function habitAuto(u){if(habitUse(u)&&!habitClean()&&(habitNeed()>0||u.hp<u.max*.5))await habitTake(u);else if(habitHold(u))await healed(u,'+'+habitHeld(u),.4);}
// The same in first person. fp.calm: seconds for which the enemies are slow.
function fpHabit(){
  if(!fp||fp.paused||fp.down||fp.over||!habitUse(fp.h))return;const{p}=habitDose(fp.h);fp.calm=10*p;tone('sine',330,660,.5,.16);tone('sine',495,990,.7,.1,.15);toast(p>.06?STORY.habit.name:'Steady again',p>.3?'Everything slows down':'',1400);}
function fpHoldOn(){if(!fp||fp.paused||fp.down||fp.over||!habitHold(fp.h))return;habitHeld(fp.h);}
function fpHabitHud(set){const h=fp.h;if(!h.habit||h.habit.taken&&fp.quiet>14){habitStart();party.forEach(derive);h.habit=h.habit||{};}
  set('fpHabit',habitUse(h)?STORY.habit.name+(habitOver(h)||!habitClean()&&habitNeed()>0?'!':''):'',(e,v)=>{e.hidden=!v;e.firstElementChild.textContent=v.replace('!','');e.classList.toggle('glow',v.endsWith('!'));});
  set('fpHold',habitHold(h),(e,v)=>{e.hidden=!v;});}

/* ---------- crew who leave, and come back one at a time ----------
   The step "part" sends everybody but the captain away, for as many acts as it takes, and "return" brings one of them back (or "all"). Until the last one is back the flag
   "parted" is on. Unlike "stay" and "rejoin", flying off or a new act does not bring them back. In any text {next} is the name of whoever comes back next, {back} of
   whoever came back last, {captain} is the captain and {crew} the names of those who are here. {taken 128} is how often the habit was taken, and 128 more, in words; {Taken 128} starts with a capital. */
const goneNow=()=>(run&&run.gone)||[];
function crewPart(s){
  const c=captain(),l=party.filter(h=>h!==c);if(!l.length)return;run.gone=goneNow().concat(l.map(h=>({level:plevel,who:pack(h)})));party=[c];run.flags.parted=true;if(s.flag)run.flags[s.flag]=true;
  drawParty();if(!s.quiet)toast(l.length>1?'You are on your own':l[0].name+' is gone','',2600);
}
function crewReturn(s){
  const l=goneNow();let n=s.all?l.length:1;
  while(n-->0&&l.length&&party.length<PT_STORIES.LIMITS.crew){const a=l.shift(),h=hydrate(a.who),up=Math.max(0,plevel-(a.level|0));h.mx+=4*up;h.pts+=PTS.RULES.per*up;derive(h);h.hp=h.max;party.push(h);run.back=h.name;if(s.flag)run.flags[s.flag]=true;}
  run.gone=l;run.flags.parted=l.length>0;drawParty();
}
// How often the captain has taken it in all, in words: "{taken 128}" in a text is that many more than the game has seen.
const SMALL='zero,one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen'.split(','),TENS=',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
const inWords=n=>n<20?SMALL[n]:n<100?TENS[n/10|0]+(n%10?'-'+SMALL[n%10]:''):n<1000?SMALL[n/100|0]+' hundred'+(n%100?' and '+inWords(n%100):''):String(n);
const takenWords=(m,T,more)=>{const r=run&&run.habit||{},w=inWords(clamp((+more|0)+(r.n|0)+(r.slips|0),0,9999));return T==='T'?w[0].toUpperCase()+w.slice(1):w;};
const crewWord=w=>w==='captain'?(captain()||{}).name||'Captain':w==='next'?((goneNow()[0]||{}).who||{}).name||'somebody':w==='back'?(run&&run.back)||'somebody':party.filter(h=>!h.cap).map(h=>h.name).join(', ').replace(/, ([^,]*)$/,' and $1')||'nobody';

/* ---------- a page of plain text ----------
   The step "card", or "card" on an act: words on black, for an epigraph or the passing of a year. {"text": "...", "by": "...", "button": "..."} */
function showCard(c){
  if(autoPlay)return Promise.resolve();
  return new Promise(res=>{const e=$('card'),t=$('cardText');t.textContent='';for(const p of paras(c.text)){const o=document.createElement('p');o.textContent=named(p);t.append(o);}$('cardBy').textContent=named(c.by||'');$('cardBy').hidden=!c.by;
    const b=$('cardGo');b.textContent=c.button||'Go on';b.onclick=()=>{b.onclick=null;e.classList.remove('on');setTimeout(()=>{e.hidden=true;res();},700);};e.hidden=false;e.offsetWidth;e.classList.add('on');setTimeout(()=>b.focus({preventScroll:true}),900);});
}

/* ---------- whales ----------
   "whales" on a floor: a list of {"at": [x, z], "up": 14, "size": 1, "ring": 12, "speed": 1, "color": "#bfefff", "still": true}. at: tiles, and they can be outside the map.
   They swim in a ring of that many tiles round at, or hang there if still. Lamps along their sides light up the water. */
function whale(size,color){
  const g=new THREE.Group(),skin=new THREE.MeshLambertMaterial({color:new THREE.Color(color).multiplyScalar(.34),emissive:new THREE.Color(color).multiplyScalar(.1),fog:false}),pale=new THREE.MeshLambertMaterial({color,emissive:new THREE.Color(color).multiplyScalar(.25),fog:false});
  // the body, cut round its length: how thick it is from the nose to the tail
  const P=[[0,-7],[.9,-6.7],[1.6,-5.6],[2.05,-4],[2.2,-2],[2.1,0],[1.7,2.2],[1.15,4.2],[.65,6],[.34,7.4],[0,7.8]].map(([r,z])=>new THREE.Vector2(r,z)),body=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(26).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y)),18),skin);
  body.rotation.x=Math.PI/2;body.scale.z=.82;g.add(body);const jaw=new THREE.Mesh(G.ball,pale);jaw.position.set(0,-.75,-3.4);jaw.scale.set(1.75,1.15,3.3);g.add(jaw);
  const fin=new THREE.Mesh(G.ball,skin);fin.position.set(0,1.75,2.4);fin.scale.set(.16,.7,.9);fin.rotation.x=-.5;g.add(fin);
  const arms=[-1,1].map(s=>{const a=new THREE.Group(),m=new THREE.Mesh(G.ball,skin);m.scale.set(2.1,.16,.75);m.position.x=s*1.8;a.add(m);a.position.set(s*1.6,-.7,-2.4);a.rotation.y=s*-.45;g.add(a);return a;});
  const tail=new THREE.Group();for(const s of[-1,1]){const m=new THREE.Mesh(G.ball,skin);m.scale.set(1.9,.13,.8);m.position.set(s*1.35,0,.5);m.rotation.y=s*-.4;tail.add(m);}tail.position.z=7.2;g.add(tail);
  const tone3=new THREE.Color(color).getHex(),lit=[];for(const s of[-1,1])for(let i=0;i<7;i++){const l=glow(tone3,1.5-.11*i,.95);l.material.fog=false;l.position.set(s*(2.12-.03*i*i),.05-.05*i,-4.2+i*1.5);g.add(l);lit.push(l);}
  for(const s of[-1,1]){const e=new THREE.Mesh(G.ball,bas(0x05080c,{fog:false}));e.scale.setScalar(.17);e.position.set(s*1.68,-.25,-5.1);g.add(e);}
  g.scale.setScalar(size);return{g,arms,tail,lit};
}
function floorWhales(){
  const l=map.data&&!site&&map.data.whales;if(!Array.isArray(l))return;const n=(v,d)=>Number.isFinite(+v)?+v:d;
  l.slice(0,6).forEach((o,i)=>{if(!o||!Array.isArray(o.at)||o.ifFlag&&!run.flags[o.ifFlag]||o.ifNot&&run.flags[o.ifNot])return;const w=whale(n(o.size,1),typeof o.color==='string'&&/^#[0-9a-f]{6}$/i.test(o.color)?o.color:'#9fe4ff'),h=new THREE.Group(),r=n(o.ring,14)*CELL,sp=n(o.speed,1),up=n(o.up,14),p=i*2.1;
    h.userData.moves=true;h.add(w.g);floorG.add(h);const cx=n(o.at[0],0)*CELL,cz=n(o.at[1],0)*CELL;if(o.still){h.position.set(cx,up,cz);h.rotation.y=n(o.turn,60)*Math.PI/180;}
    turners.push(()=>{const t=time*sp,f=Math.sin(t*1.1+p);if(!o.still){const a=t*2.6/r*1.6+p;h.position.set(cx+Math.cos(a)*r,up+Math.sin(t*.3+p)*1.2,cz+Math.sin(a)*r);h.rotation.y=-a+Math.PI;h.rotation.z=.12;}else h.position.y=up+Math.sin(t*.4+p)*.25;
      w.tail.rotation.x=f*.32;w.g.rotation.x=f*.03;w.arms[0].rotation.z=.25+f*.14;w.arms[1].rotation.z=-.25-f*.14;w.lit.forEach((s,j)=>{s.material.opacity=.55+.4*Math.sin(t*1.4-j%7*.7);});});});
}
