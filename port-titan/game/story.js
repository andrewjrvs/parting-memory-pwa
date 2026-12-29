// Terminals, walking about, and the story engine.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- wall terminals: messages, the bank account, and a story action ---------- */
// A terminal is a wall tile with a screen (legend kind 'terminal'). Walking into it opens this menu.
// Messages arrive through the story step 'message' and are read here; 'pay' puts credits in the account.
const inbox=()=>run?(run.inbox||(run.inbox=[])):[],unread=()=>inbox().filter(m=>!m.read).length;
function updateMail(){
  const n=run&&STORY?unread():0,e=$('infoD');if(e){e.hidden=!n;e.textContent=n?(n===1?'1 message waiting':n+' messages waiting')+' at a terminal':'';}
  if(map&&map.props)for(const p of map.props.values())if(p.type==='wallterm'&&p.screens)for(const m of p.screens)m.color.setHex(n?0xffb03a:0x4fe0ff);
}
function findEvent(when,key){
  const ch=chapterNow();if(!ch)return null;const evs=ch.events||[],fid=run.loc&&run.loc.type==='floor'?run.loc.id:null;
  for(let i=0;i<evs.length;i++){const e=evs[i];if(e.when!==when||(e.key||'')!==(key||''))continue;if(e.floor&&fid&&e.floor!==fid)continue;if(e.once&&run.fired[run.chapter+':'+i])continue;if(!cond(e))continue;return e;}
  return null;
}
// deep: how many screens into the terminal this one is. The last button is the way back, and the browser's Back button takes it too.
let termOut=null;
function termScreen(title,lines,buttons,deep=2){
  return new Promise(res=>{
    const shown=performance.now(),fresh=()=>performance.now()-shown>350;holdStops.forEach(f=>f());
    $('tmTitle').textContent=named(title);const t=$('tmText');t.textContent='';for(const l of lines){const p=document.createElement('p');if(l&&l.dim){p.className='dim';p.textContent=named(l.dim);}else p.textContent=named(l);t.append(p);}
    const b=$('tmBtns');b.textContent='';for(const[label,val,off]of buttons){const e=document.createElement('button');e.className=val==='back'||val==='off'?'go alt':'go';e.textContent=named(label);if(off)e.disabled=true;let armed=false;
      e.addEventListener('pointerdown',()=>{armed=fresh();});e.onclick=ev=>{if(!(armed||(ev.detail===0&&fresh())))return;res(val);};b.append(e);}
    termOut={deep,go(){if(!--this.deep)$('term').hidden=true;res(buttons[buttons.length-1][1]);}};$('term').hidden=false;$('term').scrollTop=0;BACK.sync();});
}
async function openTerminal(p){
  const name=p.name||'Terminal';sfx.pick();
  for(;;){
    const n=unread(),here=aboard(),act=!here&&p.letter&&findEvent('terminal',p.letter);
    const pick=await termScreen(name,[here?hullText()+'. Port network in range.':'Port network, public access.',n?(n===1?'You have 1 unread message.':'You have '+n+' unread messages.'):{dim:'No unread messages.'}],
      [['Messages'+(n?' ('+n+' new)':''),'mail'],['Bank account','bank'],['Send a message','send']].concat(act?[[(p.action||'Use this terminal')+(p.rating?' (lock '+p.rating+')':''),'act']]:[]).concat(STORY.modelViewer?[['Model viewer','models']]:[]).concat([['Log off','off']]),1);
    if(pick==='off')break;
    if(pick==='models'){await openViewer();continue;}
    if(pick==='mail'){
      for(;;){const list=inbox().slice().reverse();
        const m=await termScreen('Messages',list.length?[{dim:'Newest first. Unread messages are marked with a dot.'}]:[{dim:'Your inbox is empty.'}],list.map(m=>[(m.read?'':'● ')+(m.from||'Unknown')+': '+(m.subject||'No subject'),m]).concat([['Back','back']]));
        if(m==='back')break;
        const first=!m.read;m.read=true;if(first&&m.flag)run.flags[m.flag]=true;updateMail();
        await termScreen(m.subject||'No subject',[{dim:'From '+(m.from||'Unknown')}].concat(paras(m.text)),[['Back','back']],3);
        if(first){$('term').hidden=true;const done=await trigger('read',m.id);autosave();if(done&&state!=='explore')return;}
      }
    }else if(pick==='bank'){
      for(;;){const c=await termScreen('Bank account',['In the account: '+bank+' credits.','Carried by the crew: '+credits+' credits.',{dim:'Shops take carried credits. Credits in the account are safe until you withdraw them.'}],
          [['Deposit 50','d50',credits<50],['Deposit all','dall',credits<1],['Withdraw 50','w50',bank<50],['Withdraw all','wall',bank<1],['Back','back']]);
        if(c==='back')break;const amt=c==='d50'?50:c==='dall'?credits:c==='w50'?50:bank;
        if(c[0]==='d'){credits-=amt;bank+=amt;}else{bank-=amt;credits+=amt;}sfx.pick();drawParty();}
      autosave();
    }else if(pick==='send'){
      await termScreen('Send a message',['Outgoing messages are not available on this network yet.',{dim:'This will be added in a later update.'}],[['Back','back']]);
    }else if(pick==='act'){
      if(p.rating){const c=hack(p);if(!c.ok){sfx.bump();await termScreen('Access denied',[lockText(p,c)+'.'],[['Back','back']]);continue;}}
      $('term').hidden=true;await trigger('terminal',p.letter);autosave();if(state!=='explore')return;break;
    }
  }
  $('term').hidden=true;
}

/* ---------- exploring ---------- */
async function faceDir(d){const turns=(d-pos.dir+4)%4;if(!turns)return;await turnBy(turns===3?-1:1);if(turns===2)await turnBy(1);}
async function step(f,s){
  if(busy||state!=='explore')return;initAudio();keepLive();
  const d=(pos.dir+(s?(s>0?1:3):(f<0?2:0)))%4,nx=pos.x+DX[d],nz=pos.z+DZ[d];
  if(nx<0||nz<0||nx>=map.W||nz>=map.H){sfx.bump();return;}
  const k=kk(nx,nz);
  const edge=between(kk(pos.x,pos.z),d);if(edge>=0){busy=true;await faceDir(d);const p=map.props.get(edge);await withBusy(()=>interact(p,edge));return;}
  if(inWay(k)){busy=true;await faceDir(d);const p=map.props.get(k);await withBusy(()=>interact(p,k));return;}
  if(!isOpen(nx,nz)){sfx.bump();return;}
  if(map.enc.has(k)){busy=true;await faceDir(d);return startCombat(k);}
  busy=true;sfx.step();const x0=pos.px,z0=pos.pz;
  await tween(.2,t=>{const e=ease(t);pos.px=x0+(nx*CELL-x0)*e;pos.pz=z0+(nz*CELL-z0)*e;});
  pos.x=nx;pos.z=nz;busy=false;if(run)run.beat=((run.beat|0)+1)%5040;reveal();{const p=map.props.get(k);setHint(p&&p.back!=null&&p.letter&&findEvent('bump',p.letter)?'Face it and step closer to look at: '+named(p.name||'what is on it'):'');}
  if(run&&!site&&map.marks&&map.data)for(const c in map.marks){const L=(map.data.legend||{})[c];if(L&&L.kind==='mark'&&map.marks[c].includes(k)&&(L.place!=='light'||litNow(k))){await withBusy(()=>trigger('step',c));break;}}
  await wildHere();
}
/* Animals and the like that find the crew as they walk. On a floor:
   "wild": {"groups": [{"title": "Mine dogs", "group": ["dog", "dog"]}], "every": [12, 20], "max": 3, "ifNot": "aFlag"}
   every: how many steps between two meetings, at least and at most. max: how many there can be on this floor. They come in the order they are listed. */
// "quake" on a floor: while its conditions hold, the place is coming apart. The ground jumps every few seconds.
let quakeT=0,jolt=0;
function quake(dt){const q=map.data&&!site&&map.data.quake;if(!q||!run||!cond(q)){jolt=0;return;}quakeT-=dt;if(quakeT<=0){quakeT=2.6+3.4*R();jolt=.75;if(state==='explore')sfx.boom();}jolt=Math.max(0,jolt-dt);
  const a=.012+.09*jolt;wCam.position.y+=Math.sin(time*47)*a;wCam.position.x+=Math.sin(time*39+1)*a*.7;wCam.rotation.z=Math.sin(time*31)*a*.35;}
async function wildHere(){
  const w=run&&!site&&state==='explore'&&map.data&&map.data.wild;if(!w||busy||!cond(w))return;const gs=(Array.isArray(w.groups)?w.groups:[]).filter(g=>g&&Array.isArray(g.group)&&g.group.some(k=>FOES[k]));if(!gs.length)return;
  const all=run.wild||(run.wild={}),key=run.chapter+':'+map.id,lo=Math.max(3,w.every&&w.every[0]|0||12),hi=Math.max(lo,w.every&&w.every[1]|0),c=all[key]||(all[key]={met:0,left:ri(lo,hi)});
  if(c.met>=(w.max==null?3:w.max|0)||--c.left>0)return;const g=gs[c.met%gs.length];c.met++;c.left=ri(lo,hi);
  await withBusy(async()=>{if(await battle(g.group.filter(k=>FOES[k]).slice(0,12),g.title||'Something comes out of the dark'))autosave();});
}
async function turnBy(s){
  if(state!=='explore')return;const was=busy;busy=true;const y0=pos.yaw;await tween(.17,t=>{pos.yaw=y0-s*Math.PI/2*ease(t);});
  pos.dir=(pos.dir+s+4)%4;pos.yaw=-pos.dir*Math.PI/2;busy=was;reveal();
}
function turnBtn(s){if(!busy&&state==='explore'){initAudio();turnBy(s);}}
function giveLoot(l,title){
  l=l||{};const bits=[];if(l.credits){credits+=l.credits;bits.push(l.credits+' credits');}if(l.potions){potions+=l.potions;bits.push(l.potions===1?'a potion':l.potions+' potions');}if(l.grenades){grenades+=l.grenades;bits.push(l.grenades===1?'a grenade':l.grenades+' grenades');}
  for(const id of l.items||[]){if(foundOnly()&&GUNS[id])roamGun(id);else stash.push(id);bits.push(itemName(id).toLowerCase());}
  sfx.pick();toast(title,bits.length?'You get '+bits.join(', ')+((l.items||[]).length?'. Tap a crew card to equip':''):'It is empty',3400);drawParty();
}
const hack=(p,k)=>checkSkill('lock',p.rating,'lock:'+(run?run.chapter:'')+':'+(map.id||'')+':'+(k==null?p.letter:k));
const lockText=(p,c)=>'The lock is rated '+p.rating+'. '+(c.base?'Your best hacker is '+c.who.name+', at '+c.base:named('{Nobody in the crew can|You cannot} hack'));
async function interact(p,k){
  if(aboard()&&await useAboard(p))return;
  const handled=run&&!site&&!aboard()&&p.letter?await trigger('bump',p.letter):false;
  if(p.type==='door'){if(state!=='explore'||map.props.get(k)!==p||p.stay&&handled)return;if(p.locked&&!(p.flag&&run.flags[p.flag])){if(handled)return;
      if(!p.rating){sfx.bump();toast(p.name||'A locked door','It will not open yet');return;}
      const c=hack(p,k);if(!c.ok){sfx.bump();toast(p.name||'A locked door',lockText(p,c),3000);return;}
      sfx.pick();toast(p.name||'A locked door',c.who.name+(c.lucky?' gets lucky and':'')+' hacks the lock',2600);p.locked=false;await openDoor(k);}
    else await openDoor(k);return;}
  const games=arcadeGames(p);if(games.length&&state==='explore'&&map.props.get(k)===p){await runArcade(p,games,handled);return;}
  if(handled)return;
  if(p.type==='wallterm'){await openTerminal(p);return;}
  if(p.type==='scenery'||p.type==='parked'){sfx.bump();if(p.name)toast(p.name,'');return;}
  if(p.type==='crate'){removeProp(k);const lt=p.loot&&p.loot.items?Object.assign({},p.loot,{items:p.loot.items.filter(i=>!(PT_DATA.NOCRATE||[]).includes(i))}):p.loot;giveLoot(lt,p.name||'Supply crate');}
  else if(p.type==='med'){let any=false;party.forEach(h=>{if(h.hp<h.max){h.hp=h.max;any=true;}});sfx.heal();toast(p.name||'Med station',any?'Everyone is patched up':'Nobody needs it right now');setHint('Come back here whenever you need it');}
  else if(p.type==='ship'){const fl=map.data;if(fl&&!fl.locked){const c=await say(p.name||'The Wren',['The ramp is down and the engines are warm.'],['Lift off','Stay']);if(c===0)await gotoSpace(fl.on||null);}else toast(p.name||'The Wren','Not yet. There is still work to do here');}
  else if(p.type==='lift'){const c=await say('A cargo lift',['It still has power. The deck below is darker, and whatever holds it will be tougher. Your wounds come with you.'],['Ride it down','Not yet']);if(c===0){depth++;siteLv++;enterLevel(genMap(depth,site?siteName():null));toast(map.name,'The air is thin down here');}}
  else toast(p.name||'Nothing happens','There is nothing to do here yet');
}
function enterLevel(m){
  map=m;buildWorld();Object.assign(pos,{x:m.sx,z:m.sz,px:m.sx*CELL,pz:m.sz*CELL,dir:m.sdir,yaw:-m.sdir*Math.PI/2});reveal();drawParty();setHint('');updateMail();
}

/* ---------- story engine: Story > Acts > Floors and Events (acts are stored as "chapters" so older stories and saves still load) ---------- */
const chapterNow=()=>STORY&&run?STORY.chapters.find(c=>c.id===run.chapter):null;
const paras=t=>String(t||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
// Is anyone in the crew from one of these origins? One origin, or a list. A knocked-out crew member still counts.
const hasCrew=w=>PT_STORIES.wants(w).some(r=>party.some(h=>h.race===r));
const cond=o=>{const f=run.flags;return(!o.ifFlag||!!f[o.ifFlag])&&(!o.ifNot||!f[o.ifNot])&&(!o.ifGoal||run.goal===o.ifGoal)&&(!o.ifCrew||hasCrew(o.ifCrew))&&(!o.ifNoCrew||!hasCrew(o.ifNoCrew))&&(!o.ifReply||!!run.replied)&&(!o.ifDrawn||run.drawn===o.ifDrawn)&&valuesFit(o.ifValue);};
async function withBusy(fn){keepLive();busy=true;try{await fn();}finally{if(state==='explore'||state==='space'){busy=false;drawParty();if(state==='explore')reveal();else drawSpace();}}}
function floorMap(fid){const ch=chapterNow(),fl=ch&&(ch.floors||[]).find(f=>f.id===fid);if(!fl)return null;return run.floors[fid]||(run.floors[fid]=makeFloor(fl));}
function placeFloor(fid){
  const m=floorMap(fid);if(!m)return false;state='explore';site=null;document.body.classList.add('game');document.body.classList.remove('space','combat','shipfight');
  $('landBtn').hidden=true;$('labels').textContent='';$('leaveBtn').textContent='Return to ship';$('leaveBtn').hidden=!(m.data.on&&!m.data.locked);run.loc={type:'floor',id:fid};enterLevel(m);return true;
}
// at: a letter on that floor, such as the door the crew came through. They arrive beside it with their backs to it.
function standBy(c){
  const W=map.W;for(const k of map.marks[c]||[])for(let i=0;i<4;i++){const x=k%W+DX[i],z=(k/W|0)+DZ[i];if(x<0||z<0||x>=W||z>=map.H||!isOpen(x,z)||inWay(kk(x,z))||map.enc.has(kk(x,z)))continue;
    Object.assign(pos,{x,z,px:x*CELL,pz:z*CELL,dir:i,yaw:-i*Math.PI/2});reveal();return true;}
  return false;
}
async function gotoFloor(fid,at){
  if(!floorMap(fid))return toast('Story error','There is no floor called '+fid);
  await fade(true);placeFloor(fid);if(at)standBy(at);await roamReady();await fade(false);const fl=map.data;if(fl.desc)toast(fl.name,fl.desc,3600);autosave();await trigger('enter',fid);
}
// One of the crew can wait somewhere while the rest go on: the last one of an origin. A crew of one never splits up. They come back with
// the step 'rejoin', and in any case when the crew flies off or a new act begins, with the levels the others gained meanwhile.
function leaveBehind(race,flag){
  if(party.length<2)return;let i=-1;party.forEach((h,j)=>{if(!race||h.race===race)i=j;});if(i<0)return;
  const h=party[i];(run.away||(run.away=[])).push({at:i,level:plevel,who:pack(h)});party.splice(i,1);if(flag)run.flags[flag]=true;drawParty();toast(h.name+' stays behind','They will be back with you afterwards');}
function rejoin(){
  const l=run.away||[];if(!l.length)return;run.away=[];for(const a of l.reverse()){const h=hydrate(a.who),up=Math.max(0,plevel-(a.level|0));h.mx+=4*up;h.pts+=PTS.RULES.per*up;derive(h);h.hp=Math.min(h.max,Math.max(1,h.hp)+4*up);party.splice(Math.min(a.at|0,party.length),0,h);}drawParty();toast('Together again',l.map(a=>a.who.name).join(', ')+' is back with the crew');}
async function gotoSpace(at){await fade(true);rejoin();enterSpace(at||(map&&map.data&&map.data.on)||null);await fade(false);autosave();if(await trigger('fly',''))autosave();}
const hasEvent=(when,key)=>((chapterNow()||{}).events||[]).some(e=>e.when===when&&(e.key||'')===key);
async function trigger(when,key){
  const ch=chapterNow();if(!ch)return false;const evs=ch.events||[],fid=run.loc&&run.loc.type==='floor'?run.loc.id:null;
  for(let i=0;i<evs.length;i++){const e=evs[i],fk=run.chapter+':'+i;
    if(e.when!==when||(when!=='start'&&(e.key||'')!==(key||'')))continue;
    if(e.floor&&fid&&e.floor!==fid)continue;if(e.once&&run.fired[fk])continue;if(!cond(e))continue;
    run.fired[fk]=1;await runSteps(e.do||[]);return true;}
  return false;
}
/* Replies a small language model writes (llm.js), if the player turned it on. A step "say" with "reply": "leader" shows what that character answers to the crew's
   last choice in place of its own text, which stays the line for everybody else and for when nothing good comes. The character's "context" tells the model who they are. */
const mindOf=id=>PT_LLM.on()&&!autoPlay&&id&&(STORY.characters||[]).find(c=>c.id===id&&c.context)||null;
function mindFor(c,s){
  // what they know of the crew: the character's own list, or else the crew's reputation and the last things it chose
  let knows=(c.knows||[]).filter(cond).map(k=>k.text);
  if(!(c.knows||[]).length){const d=VALUES.get('reputation'),did=(run.said||[]).slice(0,-1).slice(-3).map(x=>x.replace(/[.\s]+$/,''));
    if(d)knows.push("The crew's reputation is "+PT_STORIES.levelOf(d,valueNow(d))+'.');if(did.length)knows.push('Before this the crew chose: '+did.join('; ')+'.');}
  if(s&&s.situation)knows.push(s.situation);
  return{context:named(c.context),knows:knows.map(named),examples:(c.examples||[]).map(e=>e.map(named)),past:(run.talk||{})[c.id]||[],cue:(run.said||[]).slice(-1)[0]||'Hello.'};
}
async function speak(s,heard){
  const c=mindOf(s.reply),lines=paras(s.text),btns=[s.button||'Continue'];if(!c)return say(s.title||'',lines,btns,s.picture);
  thinking(s.title||'',s.picture);const o=mindFor(c,s),t=await PT_LLM.reply(o);
  if(!t)return say(s.title||'',lines,btns,s.picture);
  run.replied=t;if(heard)heard();const all=run.talk||(run.talk={});all[c.id]=[...(all[c.id]||[]),[o.cue,t]].slice(-2);
  const p=say(s.title||'',['"'+t+'"'],btns,s.picture),by=document.createElement('p');by.className='by';by.textContent='Written on this device by '+PT_LLM.model().name;$('stText').append(by);return p;
}
// A choice with "reword" has the crew's spoken answers put in other words, to fit what was just said to them. What an answer does stays the same.
const spoken=o=>/^["“]/.test(named(o.label)),heardIn=t=>{const l=named(String(t||'')).match(/["“][^"”]+["”]/g);return l?l[l.length-1]:'';};
function rephrase(s,heard){const os=(s.options||[]).filter(o=>o&&o.label&&spoken(o)),h=heard||heardIn(s.text);return h&&os.length?{os,...PT_LLM.reword(h,os.map(o=>named(o.label)))}:null;}
async function runSteps(steps){
  run.replied='';const ahead=new Map(),wants=s=>s.t==='choice'&&s.reword&&PT_LLM.on()&&!autoPlay;
  if(steps.some(s=>s.t==='say'&&mindOf(s.reply)))PT_LLM.load().catch(()=>{}); // it takes a moment, and the crew reads a while before anybody has to answer
  {const s=steps.find(wants);if(s&&!s.ifReply&&cond(s))ahead.set(s,rephrase(s));}
  for(const s of steps){
    if(state==='over'||state==='won'||state==='title')return;if(!cond(s))continue;
    // these take over the whole screen, so a first person floor waits until they are done
    roamOff=['defend','duel','minigame','blockade','shipfight','poker','join'].includes(s.t);if(roamOff&&isRoam())fpClose();
    if(s.t==='say')await speak(s,()=>{const n=steps.slice(steps.indexOf(s)+1).find(x=>x.t==='choice');if(n&&wants(n))ahead.set(n,rephrase(n,run.replied));});
    else if(s.t==='choice'){const every=(s.options||[]).filter(o=>o&&o.label),fit=every.filter(cond),os=fit.length?fit:every.slice(0,1);if(os.length){const cs=os.map(x=>{const n=clamp(x.rating|0,0,PTS.MAX),id=SK.by.has(x.skill)?x.skill:'persuasion';if(!n)return x.label;
        const c=checkSkill(id==='persuasion'?'talk':id,n,'say:'+run.chapter+':'+(s.title||'')+':'+x.label,true),nm=SK.by.get(id).name+' '+n;
        return{label:x.label,note:c.ok?nm+', '+c.who.name+(c.lucky?' gets lucky':''):'Needs '+nm,off:!c.ok};});
      // A choice with nothing the crew can pick would trap them, so the first answer opens.
      if(cs.every(c=>c.off))cs[0]=os[0].label;
      const re=wants(s)?ahead.get(s)||rephrase(s):null;let shown=os.map(x=>x.label);
      if(re){if(re.out.some(t=>!t)){thinking(s.title||'',s.picture);await Promise.race([re.done,new Promise(r=>setTimeout(r,4000))]);}re.stop();
        shown=os.map(x=>{const t=re.out[re.os.indexOf(x)];return t?'"'+t+'"':x.label;});cs.forEach((c,i)=>{if(typeof c==='string')cs[i]=shown[i];else c.label=shown[i];});}
      const next=steps.slice(steps.indexOf(s)+1).find(x=>x.t==='say'&&mindOf(x.reply));if(next)PT_LLM.warm(mindFor(mindOf(next.reply),next));
      const at=await say(s.title||'',paras(s.text),cs,s.picture),o=os[at];run.said=[...(run.said||[]),named(shown[at])].slice(-6);if(o.flag){run.flags[o.flag]=true;refreshDoors();}
      if(o.add&&typeof o.add==='object')for(const k of Object.keys(o.add))changeValue(k,o.add[k]);}}
    else if(s.t==='fight'){const g=(s.group||[]).filter(k=>FOES[k]);if(g.length&&isRoam()){if(!await roamFight(g,s))return;}else if(g.length&&!await battle(g,s.title,undefined,!!s.fists,s.allies))return;}
    else if(s.t==='shipfight'){const i=ENEMIES.findIndex(e=>e.ship===s.ship);if(!await shipFight(i<0?0:i,{title:s.title,mend:s.mend}))return;}
    else if(s.t==='ship'){if(PT_DATA.CRAFT[s.id]){setCraft(s.id);drawParty();if(!s.quiet){sfx.win();toast('The '+craft().name+' is yours','Hull '+ship.max+(craft().guns>1?', and guns that hit '+craft().guns+' times as hard':''),4200);}}else toast('Story error','There is no ship called '+s.id);}
    else if(s.t==='blockade')await runBlockade(s);
    else if(s.t==='minigame')await runMinigame(s);
    else if(s.t==='poker')await runPoker(s);
    else if(s.t==='join')await TOGETHER.run(s);
    else if(s.t==='defend'){await defend(s);if(state==='title')return;}
    else if(s.t==='duel'){if(!await fpDuel(s)||state==='title')return;}
    else if(s.t==='give'){const l={potions:s.potions|0,grenades:s.grenades|0,credits:s.credits|0,items:(s.items||[]).filter(i=>WEAPONS[i]||ARMORS[i])};
      if(s.quiet){potions+=l.potions;grenades+=l.grenades;credits+=l.credits;stash.push(...l.items);drawParty();}else{giveLoot(l,s.title||'Supplies');await wait(.5);}}
    else if(s.t==='spawn'){const m=s.floor?floorMap(s.floor):map,g=(s.group||[]).filter(k=>FOES[k]);if(m&&m.marks&&g.length)for(const k of m.marks[s.at]||[]){
      if(m===map&&state==='explore')removeEnc(k);const e={group:g.slice(),title:s.title,boss:!!s.boss,fists:!!s.fists,allies:s.allies,letter:s.at};m.enc.set(k,e);if(m===map&&state==='explore')placeEnc(k,e);}
      if(m===map&&state==='explore')reveal();}
    else if(s.t==='remove'){const m=s.floor?floorMap(s.floor):map;if(m&&m.marks)for(const k of m.marks[s.key]||[]){if(m===map&&state==='explore'){removeProp(k);removeEnc(k);}else{m.props.delete(k);m.enc.delete(k);}}
      if(m===map&&state==='explore')reveal();}
    else if(s.t==='shop'){const stock=(Array.isArray(s.stock)?s.stock:[]).filter(i=>PRICE[i]);if(stock.length&&!autoPlay)await new Promise(res=>openShop({id:'shop:'+run.chapter+':'+(map&&map.id||'')+':'+(s.title||''),title:s.title,stock,done:res}));drawParty();}
    else if(s.t==='flag'){if(s.name){run.flags[s.name]=s.value!==false;refreshDoors();}}
    else if(s.t==='draw'){const all=PT_STORIES.wants(s.flags||[]),left=all.filter(f=>!run.flags[f]);run.drawn=left.length?left[Math.floor(Math.random()*left.length)]:null;if(run.drawn){run.flags[run.drawn]=true;refreshDoors();}}
    else if(s.t==='value')changeValue(s.id,s.amount,s.how==='set');
    else if(s.t==='lock'){const m=s.floor?floorMap(s.floor):map;if(m&&m.marks)for(const k of m.marks[s.key]||[]){const p=m.props.get(k),L=((m.data||{}).legend||{})[s.key];if(p&&p.type==='door')p.locked=s.value!==false;
      // locking a door that has been opened shuts it again, unless somebody stands in it
      else if(!p&&s.value!==false&&L&&L.kind==='door'&&!m.enc.has(k)&&!(m===map&&kk(pos.x,pos.z)===k))m.props.set(k,{type:'door',letter:s.key,name:L.name,locked:true,stay:!!L.stay,flag:'',rating:clamp(L.rating|0,0,100)});}if(m===map)refreshDoors();}
    else if(s.t==='stay')leaveBehind(s.race,s.flag);
    else if(s.t==='rejoin')rejoin();
    else if(s.t==='goal'){run.goal=s.id;drawParty();const g=objective();if(g)toast('New goal',g,3000);}
    else if(s.t==='goto')await gotoFloor(s.floor,s.at);
    else if(s.t==='space')await gotoSpace(s.at);
    else if(s.t==='heal'){party.forEach(h=>{h.hp=h.max;});sfx.heal();drawParty();}
    else if(s.t==='toast')toast(s.title||'',s.text||'',3400);
    else if(s.t==='message'){const id=s.id||('msg'+(inbox().length+1));if(!inbox().some(m=>m.id===id)){inbox().push({id,from:s.from||'',subject:s.subject||'',text:s.text||'',flag:s.flag||'',read:false});updateMail();if(!s.quiet){sfx.pick();toast('New message',(s.from?'From '+s.from+'. ':'')+'Read it at any terminal',3600);}}}
    else if(s.t==='pay'){const n=s.amount|0;if(n){bank=Math.max(0,bank+n);if(!s.quiet){sfx.pick();toast(n>0?'Account credited':'Account charged',(n>0?'+':'')+n+' credits'+(s.note?'. '+s.note:''),3400);}}}
    else if(s.t==='look')await changeLook(s.who,s.model);
    else if(s.t==='anim')changeAnim(s.floor,s.at,s.anim);
    else if(s.t==='sound'){if(sfx[s.name])sfx[s.name]();}
    else if(s.t==='seal'){if(s.body)run.sealed[s.body]=s.value!==false?(s.text||'The port is closed to you'):null;}
    else if(s.t==='system'){await fade(true);keepTh();loadSystem(s.id);ship.x=0;ship.z=0;enterSpace(s.at||null);await fade(false);toast(systemDef(run.system).name,'A new sky',3000);autosave();}
    else if(s.t==='chapter'){await startChapter(s.id);return;}
    else if(s.t==='end'){state='won';dropLive();document.body.classList.remove('game','space','combat','shipfight');$('landBtn').hidden=true;$('leaveBtn').hidden=true;$('winTitle').textContent=s.title||'The end';
      $('winInfo').textContent=(s.text?paras(named(s.text)).join(' ')+' ':'')+named('{Your crew|You}')+' reached level '+plevel+' and won '+wins+(wins===1?' battle.':' battles.');$('win').hidden=false;$('win').classList.toggle('lost',!!s.lost);if(s.lost)sfx.boom();else sfx.win();return;}
  }
}
// Draws a character with another of the story's models from now on, on every floor and in every act. No model goes back to their first look.
// The step anim: everybody with one of these letters begins it at the same moment. Without an animation they go back to what the floor gives them.
function changeAnim(floor,letters,id){
  const f=floor||(map&&map.id)||'';run.anims=run.anims||{};for(const l of String(letters||'').replace(/[\s,]/g,'')){if([].concat(id||[]).some(x=>PT_MOVES.find(STORY,x)))run.anims[f+':'+l]={id,at:time};else delete run.anims[f+':'+l];}
  if(map&&map.id===f)for(const p of new Set(map.props.values()))if(p.mesh&&p.mesh.userData.reanim&&String(letters||'').includes(p.letter))p.mesh.userData.reanim();
}
async function changeLook(id,model){
  if(!castOf(id))return toast('Story error','There is no character called '+id);if(model)run.looks[id]=String(model);else delete run.looks[id];
  const ld=needChar(castOf(id),true);if(ld)await ld;if(state!=='explore'||!map)return;
  for(const p of new Set(map.props.values()))if(p.who===id&&p.mesh&&p.mesh.userData.recast)p.mesh.userData.recast();
  for(const[k,e]of map.enc)if(e.mesh&&e.group.some(g=>(foeLook(g)||{}).who===id))placeEnc(k,e);
}
async function startChapter(id){
  const ch=STORY.chapters.find(c=>c.id===id);if(!ch)return toast('Story error','There is no act called '+id);
  busy=true;await fade(true);rejoin();run.chapter=id;run.floors={};run.anims={};run.goal=ch.goals&&ch.goals[0]?ch.goals[0].id:null;
  {const want=ch.system&&systemDef(ch.system).id===ch.system?ch.system:(run.system||systemDef().id);if(want!==run.system||(!BODIES.length&&(systemDef(want).bodies||[]).length)){keepTh();loadSystem(want);}}
  for(const b of ch.bodies||[])if(b&&b.id&&!BODIES.find(x=>x.id===b.id)){run.bodies.push({sys:run.system,def:b});makeBody(b,true,run.th[run.system]);}
  const st=ch.start||{},fid=st.floor||(!st.space&&ch.floors&&ch.floors[0]&&ch.floors[0].id);
  if(!(fid&&placeFloor(fid)))enterSpace(typeof st.space==='string'?st.space:null);
  await roamReady();await fade(false);
  keepLive(true);await openChapter(ch);
}
async function openChapter(ch){
  if(paras(ch.intro).length)await say(ch.title||'',paras(ch.intro),['Begin']);
  await trigger('start');
  if(state==='explore'||state==='space'){busy=false;drawParty();autosave();}
}
