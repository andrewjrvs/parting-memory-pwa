// The crew, their gear and their skills.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- crew, gear, HUD ---------- */
let credits=0,bank=0,site=null,siteLv=1;
const siteName=()=>site.name+(site.rock?' tunnels':' outlands')+', level '+siteLv;
// Tells the player about a new level: on its own, or as the end of another message.
const levelLine=()=>'. Level '+plevel+': everyone gets '+PTS.RULES.per+' skill points';
function levelToast(ms=3000,where='Tap {a|your} crew card to spend them'){sfx.heal();toast('Level '+plevel,'{Everyone gets|You get} '+PTS.RULES.per+' skill points. '+where,ms);}
function addXp(g){xp+=g;let up=false;while(xp>=30*plevel){xp-=30*plevel;plevel++;up=true;party.forEach(h=>{h.mx+=4;h.hp+=4;h.pts+=PTS.RULES.per;derive(h);});}return up;}
let party=[],stash=[],potions=4,grenades=0,plevel=1,xp=0,wins=0,depth=1,state='title',busy=false,story=null,STORY=null,run=null;

/* ---------- skills: the core list is in skills.js. SK is the catalog in use: every core skill, then the trees of the story being played ---------- */
let SK=PTS.build();
const useTrees=st=>{SK=PTS.build(st&&st.skillTrees);};
// The story's global values (story.values; see stories.js). run.values holds the ones that have changed and is saved with the game.
let VALUES=new Map();
const useValues=st=>{VALUES=new Map(PT_STORIES.readValues(st&&st.values).map(v=>[v.id,v]));};
const valueNow=d=>Object.prototype.hasOwnProperty.call(run.values,d.id)?+run.values[d.id]||0:d.start;
function changeValue(id,n,set){const d=VALUES.get(id);if(d)run.values[id]=clamp(Math.round((set?0:valueNow(d))+(+n||0)),d.min,d.max);}
function valuesFit(w){
  if(!w)return true;if(typeof w!=='object'||Array.isArray(w))return false;
  return Object.keys(w).every(k=>{const d=VALUES.get(k);return!!d&&PT_STORIES.wants(w[k]).includes(PT_STORIES.levelOf(d,valueNow(d)));});
}
const capNow=lv=>lv>1?PTS.MAX:PTS.RULES.cap;
const tot=(h,kind,b)=>PTS.total(SK,h,kind,b||0),extra=(h,kind,b)=>b?tot(h,kind,b)-tot(h,kind):0,has=(h,p)=>PTS.perk(SK,h,p);
// One lucky roll for a crew member, 0 when it is ordinary. With 100 luck the first roll of every battle is sure to be lucky.
function lr(h){if(!h||!h.sk)return 0;const sure=!!h.sureLuck;h.sureLuck=false;return PTS.luck(h,sure);}
const upCrew=()=>party.filter(h=>h.hp>0);
// The best of the crew at one effect, each with their own luck.
const best=(kind,lucky)=>upCrew().reduce((m,h)=>Math.max(m,tot(h,kind,lucky===false?0:PTS.luck(h))),0),anyHas=p=>upCrew().some(h=>has(h,p));
/* A check against a rating (a lock, a story answer). kind: an effect such as 'lock', or a skill id. The luck of a check is kept, so trying again does not roll again. */
function checkSkill(kind,rating,key,story){
  const used=run?run.used:{},read=(h,b)=>{const k=SK.by.get(kind);return k?PTS.readAt(h,k,b):Math.min(PTS.MAX,tot(h,kind,b));};let top=null;
  for(const h of upCrew()){const base=read(h,0),id=key+'|'+h.name;let b=0;if(base<rating&&base>0){if(used[id]==null)used[id]=PTS.luck(h,story&&has(h,'lucky'));b=used[id];}
    const v=b?read(h,b):base;if(!top||v>top.v||(v===top.v&&base>top.base))top={h,v,base};}
  return top?{ok:top.v>=rating,who:top.h,v:top.v,base:top.base,lucky:top.v>=rating&&top.base<rating}:{ok:false,v:0,base:0,who:null};
}
const canWear=(h,id)=>!PTS.WEAR[id]||PTS.val(h,'armor')>=PTS.WEAR[id];
const wearNote=id=>PTS.WEAR[id]?', needs Armor training '+PTS.WEAR[id]:'';
function finalStats(base,race){const o={},m=RACES[race].mod;for(const s of STATS)o[s]=clamp(base[s]+(m[s]||0),3,20);return o;}
const baseMax=(st,race)=>14+st.vig+(RACES[race].hp||0);
const baseMove=(st,race)=>Math.max(2,3+(st.agi>=13)+(st.agi>=17)-(st.agi<=6)+(RACES[race].move||0));
// Bare hands. Anyone can punch or kick an enemy in the next tile, whatever they carry. Damage grows with Might and the crew's level, and with any
// story skill that has the effect dmg:fists. A kick hits harder and knocks the target back a tile, but takes a turn to recover from.
// fists: this crew member never uses weapons or grenades, by the player's choice. What they carry stays with them. bare: their hands are empty in this fight.
const MOVES={punch:{name:'Punch',dmg:[4,7],crit:.1,act:'attack_punch'},kick:{name:'Kick',dmg:[6,9],crit:0,push:true,act:'attack_kick'}},BARE={name:'Fists',rng:1,dmg:MOVES.punch.dmg,stat:'mig'};
const fistLevel=()=>Math.min(5,plevel>>1),fistBonus=h=>Math.floor((h.st.mig-10)/2)+(RACES[h.race].melee||0)+fistLevel()+tot(h,'dmg:fists');
// Brass knuckles add this to every punch of whoever carries them, also when they fight with bare hands only. A story's fist fight or duel is without them.
// Where the crew shares what it finds, one pair in the bag serves whoever leads.
const BRASS=3,brass=h=>h&&!fistFight&&!(fp&&fp.bare)&&((h.weapons||[h.weapon]).includes('knuckles')||!!h.sk&&!!foundOnly()&&stash.includes('knuckles'))?BRASS:0;
// Whether somebody fights with their fists now. Brass knuckles in hand are fists too.
const handsOnly=h=>fistFight||!!h.fists||h.weapon==='knuckles';
function derive(h){
  const T=RACES[h.race],W=h.bare?BARE:WEAPONS[h.weapon],A=ARMORS[h.gear],s=h.st;
  h.mov=Math.max(2,baseMove(s,h.race)+(A.move<0&&has(h,'heavy')?0:A.move||0)+tot(h,'move'));h.max=h.mx+tot(h,'hp');h.hp=Math.min(h.hp,h.max);h.rng=W.rng+(W.rng>1?(T.range||0):0);h.dmg=W.dmg;h.aoe=!!W.aoe;h.wcd=W.cd?Math.max(1,W.cd-(has(h,'reload')?1:0)):0;h.rad=(W.rad||1)+(has(h,'wide')?1:0);h.grad=1+(has(h,'wide')?1:0);h.wcolor=W.color||0;
  h.dbonus=W.heals?(T.heal||0)+tot(h,'heal')+Math.max(0,Math.floor((s.wit-10)/2)):(W.stat==='mig'?Math.floor((s.mig-10)/2)+(T.melee||0):W.stat==='wit'?Math.floor((s.wit-10)/3)+(T.boom||0):Math.floor((s.aim-10)/3))+(h.bare?fistLevel()+brass(h):0)+tot(h,'dmg:'+(h.bare?'fists':kinOf(h.weapon)));if(!h.bare&&W.hits>1)h.dbonus=Math.round(h.dbonus/W.hits);
  h.armor=A.armor+(T.armor||0)+tot(h,'armor');h.deflect=Math.min(.75,(A.deflect||0)+tot(h,'deflect')/100);h.crit=.05+s.aim*.005+(T.crit||0)+(W.crit||0)+(W.rng>1?tot(h,'crit')/100:0);h.spd=s.agi/2+(T.init||0);
  h.gbonus=Math.floor((s.wit-10)/3)+(T.boom||0)+tot(h,'dmg:grenade');h.grng=3+(s.mig>=14?1:0)+tot(h,'throwRange');h.pot=15+(T.heal||0)+tot(h,'heal')+Math.max(0,Math.floor((s.wit-10)/2));
}
function toast(t,sub,ms){t=named(t);sub=named(sub);const b=$('toast');b.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s);}b.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>b.classList.remove('show'),ms||2400);}
// "tasks" on a floor: a list of {text, and any conditions}. While the crew is on that floor, the first one that fits stands in for the act's goal.
const taskNow=()=>run&&run.loc&&run.loc.type==='floor'&&map&&map.data&&Array.isArray(map.data.tasks)&&map.data.tasks.find(t=>t&&t.text&&cond(t))||null;
function objective(){if(site)return'Search the site. Return to the ship when ready';const here=taskNow();if(here)return named(String(here.text));
  const ch=chapterNow(),g=ch&&(ch.goals||[]).find(x=>x.id===run.goal);return g?named(g.text):'';}
function drawParty(){
  const p=$('party');p.textContent='';p.style.setProperty('--n',party.length>4?3:4);
  party.forEach((h,i)=>{const b=document.createElement('button');b.className='pc'+(h===cur?' act':'')+(h.hp<=0?' down':'');b.style.setProperty('--k',RACES[h.race].css);
    const n=document.createElement('b');n.textContent=h.name;const s=document.createElement('small');s.textContent=h.hp<=0?'Down':h.hp+' / '+h.max;
    const hb=document.createElement('div');hb.className='hb';const f=document.createElement('i');f.style.transform='scaleX('+clamp(h.hp/h.max,0,1)+')';hb.append(f);b.append(n,s,hb);if(h.pts>0&&(state==='explore'||state==='space')){const q=document.createElement('small');q.className='pt';q.textContent='+'+h.pts+' skill pts';b.append(q);}
    b.setAttribute('aria-label',h.name+', '+RACES[h.race].label+', '+h.hp+' of '+h.max+' health. Open gear and skills'+(h.pts>0?', '+h.pts+' skill points to spend':''));b.onclick=()=>openSheet(i);p.append(b);});
  if(state==='space'||state==='shipfight'){$('infoA').textContent=state==='space'?systemDef(run&&run.system).name:'Ship battle';$('infoB').textContent='Hull '+ship.hull+' / '+ship.max+' · '+credits+' credits';$('infoC').textContent=state==='space'?objective():'';}
  else{$('infoA').textContent=(map?named(map.name):'')+(state==='combat'?' · Battle':'');$('infoB').textContent='Level '+plevel+' · '+credits+' credits · Potions '+potions+' · Grenades '+grenades;$('infoC').textContent=state==='combat'?'':objective();}
  
}
function setHint(t){$('hint').textContent=t;}
async function fade(on){if(!on&&(state==='explore'&&floorG||state==='combat'))AHEAD.all(...state==='combat'?[arena,aCam]:[world,wCam]);$('fade').classList.toggle('on',on);await wait(.3);}
let sheetI=0;
function openSheet(i){
  if((state!=='explore'&&state!=='space')||busy)return;sheetI=i;const h=party[i],T=RACES[h.race];derive(h);
  $('shName').textContent=h.name;$('shLine').textContent=(h.cap?'Captain · ':'')+T.label+' · '+(h.gender==='f'?'Female':'Male')+' · '+h.hp+' / '+h.max+' health';
  for(const s of STATS)$('h_'+s).textContent=h.st[s];
  const fill=(sel,cur,table,empty)=>{sel.textContent='';if(empty){const o=document.createElement('option');o.value='';o.textContent='Empty';sel.append(o);}
    const ids=[...new Set([cur,...stash.filter(id=>table[id])].filter(Boolean))];for(const id of ids){const o=document.createElement('option');o.value=id;o.textContent=table[id].name+' ('+table[id].note+(table===ARMORS&&id!==cur&&!canWear(h,id)?wearNote(id):'')+')';if(table===ARMORS&&id!==cur&&!canWear(h,id))o.disabled=true;sel.append(o);}sel.value=cur||'';};
  fill($('shW'),h.weapons[0],WEAPONS);fill($('shW2'),h.weapons[1],WEAPONS,true);fill($('shA'),h.gear,ARMORS);
  for(const id of['shW','shW2'])$(id).parentElement.hidden=foundOnly();
  $('shF').value=h.fists?'fists':'';$('shAll').hidden=party.length<2;$('shAll').textContent=h.fists&&party.every(m=>m.fists)?'Weapons for the whole crew':'Bare hands for the whole crew';
  const kicks='a punch does '+MOVES.punch.dmg.map(n=>Math.max(1,n+fistBonus(h)+brass(h))).join(' to ')+(brass(h)?' with brass knuckles':'')+' and a kick '+MOVES.kick.dmg.map(n=>Math.max(1,n+fistBonus(h))).join(' to ')+'. '+T.trait;
  $('shD').textContent=h.fists?'Moves '+h.mov+' · armor '+h.armor+'. Fights with bare hands, with no weapons and no grenades: '+kicks:foundOnly()?'Moves '+h.mov+' · armor '+h.armor+'. Weapons found so far, for whoever leads: '+(foundOnly().map(w=>WEAPONS[w].name.toLowerCase()).join(', ')||'none')+'. '+T.trait:'Moves '+h.mov+' · armor '+h.armor+'. In hand: '+WEAPONS[h.weapon].name.toLowerCase()+(isKit(h.weapon)?', heals ':', damage ')+(h.dmg[0]+h.dbonus)+' to '+(h.dmg[1]+h.dbonus)+(WEAPONS[h.weapon].hits>1?', '+(WEAPONS[h.weapon].hits>2?'three times':'twice')+',':'')+(isKit(h.weapon)?' health for someone on the next tile':' at range '+h.rng)+'. Swap between the two weapons during battle. Up close, '+kicks;
  $('shSk').textContent=h.pts>0?'Skills ('+h.pts+' points to spend)':'Skills';
  $('shPot').disabled=potions<1||h.hp>=h.max;$('shPot').textContent='Use potion ('+potions+')';$('shCode').hidden=h.race!=='holo';$('sheet').hidden=false;
}
function setWeapon(slot,id){const h=party[sheetI],old=h.weapons[slot];if((old||'')===id)return;if(id){const i=stash.indexOf(id);if(i<0)return;stash.splice(i,1);}if(old)stash.push(old);h.weapons[slot]=id||null;if(!h.weapons[h.wi])h.wi=0;h.weapon=h.weapons[h.wi];h.bare=handsOnly(h);sfx.pick();openSheet(sheetI);}
function setFists(list,on){for(const h of list){h.fists=on;h.bare=handsOnly(h);derive(h);}sfx.pick();openSheet(sheetI);}
function swapGear(id){const h=party[sheetI];if(h.gear===id||!canWear(h,id))return;const i=stash.indexOf(id);if(i<0)return;stash.splice(i,1);stash.push(h.gear);h.gear=id;sfx.pick();openSheet(sheetI);}
$('shW').onchange=e=>setWeapon(0,e.target.value);$('shW2').onchange=e=>setWeapon(1,e.target.value);$('shA').onchange=e=>swapGear(e.target.value);
$('shF').onchange=e=>setFists([party[sheetI]],!!e.target.value);$('shAll').onclick=()=>setFists(party,!party.every(h=>h.fists));
$('shCode').onclick=()=>openCoder(party[sheetI]);
$('shClose').onclick=()=>{$('sheet').hidden=true;};
$('shSk').onclick=()=>openSkills(party[sheetI]);
$('shPot').onclick=()=>{const h=party[sheetI];if(potions<1||h.hp>=h.max)return;potions--;h.hp=Math.min(h.max,h.hp+h.pot+extra(h,'heal',lr(h)));sfx.heal();drawParty();openSheet(sheetI);};
/* ---------- the skills screen, opened from the crew sheet. New crew choose theirs in crew creation ---------- */
// The skills of a group in the order both lists show them: each one below the skill it builds on, with how deep it is nested.
function nestSkills(group){
  const list=SK.list.filter(k=>k.group===group),near=n=>list.some(y=>y.id===n.id),done=new Set(),out=[];
  const put=(k,deep)=>{if(done.has(k.id))return;done.add(k.id);out.push([k,deep]);for(const x of list)if(x.needs.some(n=>n.id===k.id)&&x.needs.every(n=>done.has(n.id)||!near(n)))put(x,deep+1);};
  for(const k of list)if(!k.needs.some(near))put(k,0);for(const k of list)put(k,1);return out;
}
let skU=null,skFloor={},skGroup='combat',skBy=5;
// Points spent earlier stay spent; the ones added on this visit can still be moved until Done.
function openSkills(h){
  skU=h;skFloor=Object.assign({},h.sk);if(!SK.groups.some(g=>g.id===skGroup))skGroup='combat';$('skMsg').textContent='';
  $('skName').textContent=(h.name||'Crew')+"'s skills";$('skills').hidden=false;drawSkills();$('skills').scrollTop=0;
}
function setSkill(k,up){
  const cap=capNow(plevel),r=up?PTS.raise(SK,skU,k,skBy,cap):PTS.lower(SK,skU,k,skBy,skFloor);if(r.why){$('skMsg').textContent=r.why;return;}
  $('skMsg').textContent='';const was=skU.max;skU.sk=Object.assign({},skU.sk,{[k.id]:r.to});skU.pts+=up?-r.pts:r.back;const hp=skU.hp;derive(skU);skU.hp=clamp(hp+skU.max-was,1,skU.max);
  if(up&&r.to>=PTS.MAX&&k.perk)$('skMsg').textContent='Mastered: '+PTS.PERKS[k.perk];drawSkills(k.id+(up?'+':'-'));
}
function drawSkills(focusOn){
  const mk=el,h=skU,cap=capNow(plevel),gifts=PTS.giftsOf(h.race);
  $('skPts').textContent=h.pts+(h.pts===1?' point':' points')+' left';
  const tabs=$('skTabs');tabs.textContent='';for(const g of SK.groups){const b=mk('button',g.id===skGroup?'on':'',g.name);b.onclick=()=>{skGroup=g.id;$('skMsg').textContent='';drawSkills();$('skills').scrollTop=0;};tabs.append(b);}
  for(const b of $('skStep').querySelectorAll('[data-n]'))b.classList.toggle('on',+b.dataset.n===skBy);
  const box=$('skList');box.textContent='';const g=SK.groups.find(x=>x.id===skGroup);
  if(g.story)box.append(mk('p','about','This story adds this tree. '+(g.blurb||'')));
  for(const[k,deep]of nestSkills(skGroup)){
    const v=PTS.val(h,k.id),miss=PTS.missing(h,k),c=mk('div','sk'+(deep?' kid':'')),hd=mk('div','hd'),nm=mk('span');
    nm.append(mk('b','',k.name),mk('small','',PTS.titleOf(v)+' · '+k.stat+(gifts[k.id]?' · '+RACES[h.race].label+' gift':'')+(h.cap&&k.id==='leadership'?' · captain +'+PTS.LEAD:'')));
    const btn=(t,up)=>{const b=mk('button','',t),r=up?PTS.raise(SK,h,k,skBy,cap):PTS.lower(SK,h,k,skBy,skFloor);b.setAttribute('aria-label',(up?'Raise ':'Lower ')+k.name);b.dataset.k=k.id+(up?'+':'-');if(r.why)b.setAttribute('aria-disabled','true');b.onclick=()=>setSkill(k,up);return b;};
    hd.append(nm,btn('\u2212',false),mk('span','n',v),btn('+',true));const hb=mk('div','hb'),f=mk('i');f.style.transform='scaleX('+v/PTS.MAX+')';hb.append(f);c.append(hd,hb,mk('p','',k.effect));
    if(k.needs.length)c.append(mk('p',miss.length?'need':'top',(miss.length?'Needs ':'Opened by ')+PTS.needText(SK,k.needs)));
    if(k.perk)c.append(mk('p','top',(v>=PTS.MAX?'Mastered: ':'At 100: ')+PTS.PERKS[k.perk]));
    box.append(c);}
  if(focusOn){const b=[...box.querySelectorAll('button')].find(x=>x.dataset.k===focusOn);if(b)b.focus({preventScroll:true});}
}
for(const b of $('skStep').querySelectorAll('[data-n]'))b.onclick=()=>{skBy=+b.dataset.n;drawSkills();};
$('skDone').onclick=()=>{$('skills').hidden=true;drawParty();openSheet(party.indexOf(skU));autosave();};
let autoPlay=false,autoChoice=0;
// A story's own pictures (story.pictures), shown above the text of a "say" or "choice" step. One that is not in this browser is left out.
const PICS=new Map();
function picture(id){
  const p=id&&STORY&&Array.isArray(STORY.pictures)?STORY.pictures.find(x=>x&&x.id===id):null;if(!p||!PTF.KEY.test(p.key||''))return null;
  if(!PICS.has(p.key))PICS.set(p.key,(async()=>{try{const d=TALES.files.get(p.key)||((await DB.get('packs',PTF.FILE+p.key))||{}).data;if(!d)return'';const u=new Uint8Array(d);PTF.checkPicture(u,p.id);
    return await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res('');r.readAsDataURL(new Blob([d],{type:u[0]===0xff?'image/jpeg':u[0]===0x89?'image/png':'image/webp'}));});}catch(e){return'';}})());
  return{alt:p.alt||'',src:PICS.get(p.key)};
}
let picNow=0;
function showPicture(id){const im=$('stPic'),p=picture(id),n=++picNow;im.hidden=!p;im.removeAttribute('src');if(!p)return;im.alt=p.alt;p.src.then(s=>{if(n!==picNow)return;if(s)im.src=s;else im.hidden=true;});}
// out: which choice the browser's Back button takes, and how many menus deep this one is. Without it, Back leaves the scene standing.
let sayOut=null;
// The scene while somebody thinks of what to say (speak in game/story.js): no text and no buttons yet.
function thinking(title,pic){holdStops.forEach(f=>f());showPicture(pic);$('stTitle').textContent=named(title);const t=$('stText'),p=document.createElement('p');p.className='dots';p.textContent='…';t.replaceChildren(p);$('stBtns').textContent='';sayOut=null;$('story').hidden=false;$('story').scrollTop=0;}
function say(title,paras,choices,pic,out){
  return new Promise(res=>{if(autoPlay){const i=Math.min(autoChoice,choices.length-1);return res(choices[i].off?choices.findIndex(c=>!c.off):i);}sfx.talk();
    title=named(title);paras=paras.map(named);showPicture(pic);$('stTitle').textContent=title;const t=$('stText');t.textContent='';for(const p of paras){const e=document.createElement('p');e.textContent=p;t.append(e);}
    // The tap that walked the crew into this scene must not also press a button that appears under the finger:
    // a button only counts once it has been pressed after the scene has been on screen for a moment.
    const shown=performance.now(),fresh=()=>performance.now()-shown>350;holdStops.forEach(f=>f());
    const b=$('stBtns');b.textContent='';choices.forEach((c,i)=>{const e=document.createElement('button');e.className=i?'go alt':'go';e.textContent=named(c.label||c);if(c.note){const n=document.createElement('small');n.textContent=c.note;e.append(n);}if(c.off)e.disabled=true;let armed=false;
      e.addEventListener('pointerdown',()=>{armed=fresh();});e.onclick=ev=>{if(!(armed||(ev.detail===0&&fresh())))return;$('story').hidden=true;res(i);};b.append(e);});
    sayOut=out?{deep:out.deep,go(){$('story').hidden=true;res(out.at);}}:null;$('story').hidden=false;$('story').scrollTop=0;});
}
