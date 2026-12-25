// Port Titan skills: the core list, the rules for points and luck, and what every effect means.
// The core skills are part of the game. A story can bring extra trees in story.skillTrees; build() adds those
// after the core ones, and nothing in a story can remove or replace a core skill.
// Used by index.html (the game) and editor.html (the story editor).
window.PT_SKILLS=(()=>{
'use strict';
const MAX=100,GAIN=2,NEED=10;
// start: points for new crew. per: points each crew level. cap: highest skill while the crew is level 1.
// luckChance: how many rolls in 100 are lucky at 100 luck.
const RULES={start:50,per:10,cap:30,luckChance:50};
const TITLES=[[1,'Novice'],[20,'Trained'],[40,'Skilled'],[60,'Expert'],[80,'Veteran'],[100,'Master']];
const titleOf=n=>{let t='Untrained';for(const[a,b]of TITLES)if(n>=a)t=b;return t;};

/* Effects. A skill has fx: [{k: effect, n: amount, per: every N points}] or {k, at: [[from, amount], ...]}.
   roll: true means the effect is rolled or checked when used, so luck can raise it. The others are always on. */
const KINDS={
  'dmg:pistol':{t:'damage with blaster pistols',roll:1},'dmg:rifle':{t:'damage with rifles, machine guns and shotguns',roll:1},'dmg:saber':{t:'damage with sabers, swords and knives',roll:1},
  'dmg:fists':{t:'damage with punches and kicks',roll:1},'dmg:grenade':{t:'damage with thrown grenades',roll:1},'dmg:launcher':{t:'damage with the grenade launcher',roll:1},'dmg:plasma':{t:'damage with the plasma launcher',roll:1},
  robot:{t:'damage against drones and mechs',roll:1},crit:{t:'chance of a critical hit with guns',pc:1,roll:1},pierce:{t:'enemy armor ignored by grenades and launchers',roll:1},
  throwRange:{t:'tiles of grenade range'},deflect:{t:'chance to turn aside an enemy shot',pc:1,roll:1},
  hp:{t:'health'},armor:{t:'armor'},move:{t:'move each turn'},regen:{t:'health back after every battle'},
  init:{t:'turn order',roll:1},ambush:{t:'chance to surprise enemies, who lose their first turn',pc:1,roll:1},lead:{t:'damage for crew within 3 tiles of you',roll:1},
  heal:{t:'health from potions and medkits you use',roll:1},patch:{t:'ship hull when you patch it in a ship fight',roll:1},pilot:{t:'chance to close in, pull back or break away in a ship fight',pc:1,roll:1},gun:{t:'chance to hit with the ship guns',pc:1,roll:1},
  avoid:{t:'fewer ship attacks in open space',pc:1,roll:1},lock:{t:'lock rating you can open',roll:1},talk:{t:'rating for persuading people in story choices',roll:1},price:{t:'off shop prices',pc:1,roll:1},loot:{t:'chance of an extra item in random crates',pc:1,roll:1}
};
/* Masteries: what a skill unlocks at 100. A story's own skill can use any of these too. */
const PERKS={
  double:'A second pistol shot on any turn you stand still.',rifle:'Rifle shots ignore 2 armor.',crit:'Critical hits do double damage instead of half again.',cleave:'Strike again with a blade after knocking out an enemy.',
  freegren:'Once per battle, throw a grenade without using it up.',reload:'Launchers reload one turn sooner.',wide:'Every blast reaches 1 tile wider.',firstmiss:'The first shot to hit you each battle always misses.',
  hack:'Turn one enemy drone to your side each battle.',shiprepair:'The Wren also repairs 10 hull after every ship fight.',drone:'Start each battle with a repaired drone of your own.',revive:'A potion can bring back a crew member who is down.',
  stand:'Once per battle, a knockout blow leaves you at 1 health.',heavy:'Heavy battle armor no longer slows you.',regenall:'The whole crew gets your health back after battle too.',hitrun:'Move after attacking as well as before.',
  first:'Always act before the enemy in the first round.',slip:'Walk past one enemy group on each floor without a fight.',breakaway:'Breaking away in a ship fight never fails.',shipcrit:'Hits on enemy guns and engines do double damage to them.',
  evade:'Choose whether to fight or slip away before a ship fight starts.',talkdown:'Talk one enemy group per act out of fighting.',sell:'Spare gear sells for as much as the shop charges for it.',rally:'Once per battle, give a crew member a second turn.',
  crates:'Random crates always have some gear.',lucky:'The first roll of every battle and every story choice is always lucky.'
};
const GROUPS=[['luck','Luck'],['combat','Combat'],['tech','Tech'],['body','Body'],['ship','Ship'],['people','People']];
const s=(id,name,group,stat,effect,fx,perk,needs)=>({id,name,group,stat,effect,fx,perk,needs:(needs||[]).map(([i,r])=>({id:i,rank:r}))});
const CORE=[
  s('luck','Luck','luck','Every roll','Sometimes a roll is lucky and reads your skill higher, by up to half your luck. With 50 luck, Leadership 25 could read as high as 50. A lucky attack uses the higher weapon skill for its damage, a lucky defense takes 1 damage off a hit for every 10 points it adds, and checks such as locks, repairs, prices and story choices can be lucky too.',[],'lucky'),
  s('sidearms','Sidearms','combat','Aim','+1 damage with blaster pistols for every 20 points, shared between the shots of twin pistols.',[{k:'dmg:pistol',n:1,per:20}],'double'),
  s('rifles','Rifles','combat','Aim','+1 damage with the pulse rifle and the shotgun for every 20 points. A machine gun shares it between its shots.',[{k:'dmg:rifle',n:1,per:20}],'rifle',[['sidearms',10]]),
  s('sharpshooting','Sharpshooting','combat','Aim','+1% chance of a critical hit with pistols, rifles and shotguns for every 10 points.',[{k:'crit',n:1,per:10}],'crit',[['rifles',30]]),
  s('blades','Blades','combat','Might','+1 damage with sabers, swords and knives for every 20 points, shared between the cuts of twin knives.',[{k:'dmg:saber',n:1,per:20}],'cleave'),
  s('throwing','Throwing','combat','Might','+1 damage with thrown grenades for every 20 points. They fly 1 tile further at 40 and again at 80.',[{k:'dmg:grenade',n:1,per:20},{k:'throwRange',at:[[40,1],[80,1]]}],'freegren'),
  s('heavy','Heavy weapons','combat','Wits','+1 damage with the grenade launcher and plasma launcher for every 20 points.',[{k:'dmg:launcher',n:1,per:20},{k:'dmg:plasma',n:1,per:20}],'reload',[['throwing',10]]),
  s('demolitions','Demolitions','combat','Wits','Your grenades and launchers ignore 1 enemy armor for every 20 points.',[{k:'pierce',n:1,per:20}],'wide',[['throwing',20],['mechanics',10]]),
  s('electronics','Electronics','tech','Wits','Tuned shields turn aside 3% of enemy shots for every 20 points, on top of any armor.',[{k:'deflect',n:3,per:20}],'firstmiss'),
  s('hacking','Hacking','tech','Wits','Open locked doors and terminals rated up to your skill. An easy lock is 10 and a military one is 80.',[{k:'lock',n:1,per:1}],'hack',[['electronics',10]]),
  s('mechanics','Mechanics','tech','Wits','Patch 1 more point of ship hull for every 20 points when you repair in a ship fight.',[{k:'patch',n:1,per:20}],'shiprepair'),
  s('robotics','Robotics','tech','Wits','+1 damage against drones and mechs for every 20 points.',[{k:'robot',n:1,per:20}],'drone',[['mechanics',20],['electronics',20]]),
  s('medicine','Medicine','tech','Wits','Potions and medkits you use heal 3 more health for every 20 points.',[{k:'heal',n:3,per:20}],'revive'),
  s('toughness','Toughness','body','Vigor','+3 health for every 20 points.',[{k:'hp',n:3,per:20}],'stand'),
  s('armor','Armor training','body','Vigor','+1 armor at 40 and again at 80. You can wear a deflector harness from 20 and heavy battle armor from 60.',[{k:'armor',at:[[40,1],[80,1]]}],'heavy',[['toughness',10]]),
  s('survival','Survival','body','Vigor','Get back 1 health after every battle for every 10 points.',[{k:'regen',n:1,per:10}],'regenall',[['toughness',10]]),
  s('athletics','Athletics','body','Agility','+1 damage with punches and kicks for every 20 points. +1 move each turn at 40 and again at 80. +2 health at 20, 60 and 100.',[{k:'dmg:fists',n:1,per:20},{k:'move',at:[[40,1],[80,1]]},{k:'hp',at:[[20,2],[60,2],[100,2]]}],'hitrun'),
  s('reflexes','Reflexes','body','Agility','Act earlier each round: +1 turn order for every 20 points.',[{k:'init',n:1,per:20}],'first',[['athletics',10]]),
  s('stealth','Stealth','body','Agility','5% chance for every 10 points to surprise enemies, who then lose their first turn.',[{k:'ambush',n:5,per:10}],'slip',[['athletics',20]]),
  s('piloting','Piloting','ship','Agility','+2% chance for every 10 points to close in, pull back or break away in a ship fight.',[{k:'pilot',n:2,per:10}],'breakaway'),
  s('gunnery','Gunnery','ship','Aim','+2% chance for every 10 points to hit with the ship guns.',[{k:'gun',n:2,per:10}],'shipcrit',[['piloting',10]]),
  s('astrogation','Astrogation','ship','Wits','Enemy ships find you less often in open space: 1% less for every 10 points, down from 13% each move.',[{k:'avoid',n:1,per:10}],'evade',[['piloting',20]]),
  s('persuasion','Persuasion','people','Wits','Unlocks extra answers in story choices rated up to your skill.',[{k:'talk',n:1,per:1}],'talkdown'),
  s('barter','Barter','people','Wits','Shops charge 2% less for every 10 points. Only the best trader in the crew counts.',[{k:'price',n:2,per:10}],'sell'),
  s('leadership','Leadership','people','Wits','Crew within 3 tiles of you do more damage: +1 at 20, +2 at 60 and +3 at 100.',[{k:'lead',at:[[20,1],[60,1],[100,1]]}],'rally',[['persuasion',20]]),
  s('scavenging','Scavenging','people','Wits','5% chance of an extra item in every random crate for every 20 points.',[{k:'loot',n:5,per:20}],'crates')
];
const freeze=o=>{for(const v of Object.values(o))if(v&&typeof v==='object')freeze(v);return Object.freeze(o);};freeze(CORE);
/* What each origin starts with. These skills also gain 2 for every point spent. extra: more starting points. */
const ORIGINS={
  mercurian:{gifts:{athletics:20,reflexes:10,mechanics:10}},venusian:{gifts:{blades:20,toughness:10,armor:10}},
  terran:{gifts:{persuasion:10,piloting:10,sidearms:10,medicine:10},extra:15},martian:{gifts:{sidearms:20,rifles:10,barter:10}},
  jovian:{gifts:{toughness:20,blades:10,throwing:10}},saturnian:{gifts:{medicine:20,electronics:10,throwing:10}},
  uranian:{gifts:{piloting:20,astrogation:10,gunnery:10}},neptunian:{gifts:{survival:20,toughness:10,scavenging:10}},holo:{gifts:{electronics:20,hacking:10,piloting:10}}
};
/* "Pick for me" on the crew screen: skills to raise, in order, until the points run out. */
const PICKS={
  mercurian:[['athletics',30],['reflexes',30],['sidearms',20],['toughness',10],['luck',30]],venusian:[['blades',30],['toughness',30],['armor',30],['throwing',15],['luck',30]],
  terran:[['sidearms',30],['persuasion',30],['medicine',30],['piloting',30],['gunnery',10],['leadership',15],['luck',30]],martian:[['sidearms',30],['rifles',30],['sharpshooting',15],['barter',20],['toughness',15],['luck',30]],
  jovian:[['toughness',30],['blades',30],['throwing',30],['survival',15],['luck',30]],saturnian:[['medicine',30],['electronics',30],['throwing',30],['heavy',20],['luck',30]],
  uranian:[['piloting',30],['gunnery',30],['astrogation',20],['sidearms',20],['toughness',10],['luck',30]],neptunian:[['survival',30],['toughness',30],['scavenging',30],['blades',20],['luck',30]],
  holo:[['electronics',30],['hacking',30],['sidearms',20],['mechanics',10],['luck',30]]
};
/* Armor that asks for Armor training before it can be worn. */
const WEAR={harness:20,heavy:60};

const amount=(f,v)=>f.at?f.at.reduce((t,[a,n])=>t+(v>=a?n:0),0):Math.floor(v/f.per)*f.n;
const sentence=f=>{const K=KINDS[f.k];if(!K)return'';const u=K.pc?'%':'';return'+'+f.n+u+' '+K.t+' for every '+(f.per===1?'point':f.per+' points')+'.';};
const txt=(v,n)=>String(v==null?'':v).slice(0,n),whole=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d;};
const ID=/^[a-z0-9-]{1,40}$/i;

/* Reads the trees a story brings. Core ids stay reserved, because a story skill's id becomes "tree.skill". Returns {trees, problems}. */
function readTrees(raw){
  const trees=[],problems=[],core=new Set(CORE.map(k=>k.id)),seenT=new Set();
  for(const t of Array.isArray(raw)?raw.slice(0,12):[]){
    if(!t||typeof t!=='object')continue;const tn='Skill tree "'+txt(t.name||t.id,40)+'"';
    if(!ID.test(t.id||'')||seenT.has(t.id)){problems.push(tn+' has no id of its own.');continue;}seenT.add(t.id);
    const tree={id:t.id,name:txt(t.name,40)||'Skill tree',blurb:txt(t.blurb,300),skills:[]},own=new Map();
    for(const k of Array.isArray(t.skills)?t.skills.slice(0,40):[]){
      if(!k||!ID.test(k.id||'')||own.has(k.id)){problems.push(tn+' has a skill with no id of its own.');continue;}
      const fx=(Array.isArray(k.fx)?k.fx:[]).filter(f=>f&&Object.prototype.hasOwnProperty.call(KINDS,f.k)).slice(0,6).map(f=>({k:f.k,n:whole(f.n,1,20,1),per:whole(f.per,1,MAX,20)}));
      const perk=typeof k.perk==='string'&&Object.prototype.hasOwnProperty.call(PERKS,k.perk)?k.perk:'';
      const o={id:t.id+'.'+k.id,name:txt(k.name,40)||'Skill',group:t.id,stat:txt(k.stat,20)||'Wits',fx,perk,raw:Array.isArray(k.needs)?k.needs.slice(0,4):[],needs:[]};
      o.effect=[txt(k.effect,400),fx.map(sentence).join(' ')].filter(Boolean).join(' ');own.set(k.id,o);tree.skills.push(o);
      if(!fx.length&&!perk)problems.push(tn+', skill "'+o.name+'" has no effect yet. It can still be used for checks in story choices.');
    }
    if(!tree.skills.length)problems.push(tn+' has no skills yet.');
    for(const o of tree.skills){for(const n of o.raw){if(!n||!n.id){problems.push(tn+', skill "'+o.name+'" has a needed skill that is not chosen.');continue;}const id=own.has(n.id)?own.get(n.id).id:core.has(n.id)?n.id:'';
        if(!id||id===o.id)problems.push(tn+', skill "'+o.name+'" needs a skill that does not exist.');else o.needs.push({id,rank:whole(n.rank,NEED,MAX,NEED)});}delete o.raw;}
    // Two skills that need each other could never open, so the loop is cut.
    const find=id=>tree.skills.find(x=>x.id===id),reach=(a,b,seen)=>a===b||(!seen.has(a)&&(seen.add(a),(find(a)||{needs:[]}).needs.some(n=>reach(n.id,b,seen))));
    for(const o of tree.skills)o.needs=o.needs.filter(n=>{const loop=reach(n.id,o.id,new Set());if(loop)problems.push(tn+', skill "'+o.name+'" and '+(find(n.id)||{}).name+' need each other.');return!loop;});
    trees.push(tree);
  }
  return{trees,problems};
}
/* The catalog: core skills first, always all of them, then the story's trees. */
function build(raw){
  const{trees,problems}=readTrees(raw),list=CORE.concat(...trees.map(t=>t.skills)),by=new Map(list.map(k=>[k.id,k]));
  return{list,by,trees,problems,groups:GROUPS.map(([id,name])=>({id,name})).concat(trees.map(t=>({id:t.id,name:t.name,blurb:t.blurb,story:true})))};
}

const giftsOf=race=>(ORIGINS[race]||{gifts:{}}).gifts,startPts=(race,lv)=>RULES.start+((ORIGINS[race]||{}).extra||0)+RULES.per*((lv||1)-1);
const gainOf=(race,id)=>giftsOf(race)[id]?GAIN:1;
/* Everything below takes a crew member h with h.sk = {skill id: value} and the catalog C. b is a lucky boost, 0 for none. */
// own: the points put into a skill. val: what it counts as, with the captain's bonus. h.sk only ever holds the points.
const LEAD=5,bonus=(h,id)=>h&&h.cap&&id==='leadership'?LEAD:0,own=(h,id)=>(h&&h.sk&&h.sk[id])|0,val=(h,id)=>Math.min(MAX,own(h,id)+bonus(h,id));
const missing=(h,k)=>k.needs.filter(n=>val(h,n.id)<n.rank);
const readAt=(h,k,b)=>{const v=val(h,k.id);return b&&k.id!=='luck'&&!missing(h,k).length?Math.min(MAX,v+b):v;};
function total(C,h,kind,b){if(!h||!h.sk)return 0;if(!KINDS[kind].roll)b=0;let t=0;for(const k of C.list)for(const f of k.fx)if(f.k===kind)t+=amount(f,readAt(h,k,b));return t;}
const perk=(C,h,id)=>!!(h&&h.sk)&&C.list.some(k=>k.perk===id&&val(h,k.id)>=MAX);
/* 0 for an ordinary roll, or how much higher a lucky one reads. sure: the roll is always lucky. */
function luck(h,sure){const L=val(h,'luck'),top=Math.floor(L/2);if(top<1||(!sure&&Math.random()*100>=L*RULES.luckChance/100))return 0;return 1+Math.floor(Math.random()*top);}
const lucky=k=>k.id!=='luck'&&(!k.fx.length||k.fx.some(f=>KINDS[f.k].roll));

/* What + would do for skill k with n points to spend. floor: values that cannot be taken back. */
function raise(C,h,k,n,cap){
  const v=own(h,k.id),m=missing(h,k),g=gainOf(h.race,k.id);
  if(v>=MAX)return{why:k.name+' is already at 100, the highest.'};
  if(m.length)return{why:k.name+' needs '+needText(C,m)+' first.'};
  if(v>=cap)return{why:'New crew stop at '+cap+'. Reach crew level 2 to go further.'};
  if(h.pts<1)return{why:'No skill points are left.'};
  const pts=Math.min(n,h.pts,Math.ceil((cap-v)/g));return{pts,to:Math.min(cap,v+pts*g)};
}
function lower(C,h,k,n,floor){
  const v=own(h,k.id),f0=floor[k.id]||0,g=gainOf(h.race,k.id);if(v<=f0)return{why:v?k.name+' cannot go below '+f0+'.':k.name+' has no points to take back.'};
  let f=f0,by=null;for(const o of C.list)if(own(h,o.id)>0)for(const q of o.needs)if(q.id===k.id&&q.rank-bonus(h,k.id)>f){f=q.rank-bonus(h,k.id);by=o;}
  if(v<=f)return{why:by.name+' needs '+k.name+' '+f+'. Take those points back first.'};
  const paid=Math.ceil((v-f0)/g),to=Math.max(f,f0+g*(paid-n));return{to,back:paid-Math.ceil((to-f0)/g)};
}
const needText=(C,l)=>l.map(n=>(C.by.get(n.id)||{name:'another skill'}).name+' '+n.rank).join(' and ');
/* A new or older crew member who has no skills yet: the origin's gifts, and every point their level has earned. */
const fresh=(race,lv)=>({sk:Object.assign({},giftsOf(race)),pts:startPts(race,lv)});
/* Checks saved skills. Points spent on a tree this story does not have come back to be spent again. */
function clean(C,race,sk,pts){const out=Object.assign({},giftsOf(race));let back=0;
  for(const id in sk||{}){const v=whole(sk[id],0,MAX,0);if(C.by.has(id))out[id]=Math.max(out[id]||0,v);else back+=v;}return{sk:out,pts:Math.max(0,whole(pts,0,99999,0))+back};}
function autoPick(C,h,cap){for(const[id,want]of PICKS[h.race]||[]){const k=C.by.get(id),g=gainOf(h.race,id);if(!k||missing(h,k).length)continue;const v=own(h,id),pts=Math.min(h.pts,Math.max(0,Math.ceil((Math.min(cap,want)-v)/g)));if(pts){h.sk[id]=Math.min(cap,v+pts*g);h.pts-=pts;}}}

return{MAX,LEAD,GAIN,NEED,RULES,TITLES,KINDS,PERKS,GROUPS,CORE,ORIGINS,WEAR,titleOf,sentence,readTrees,build,giftsOf,startPts,gainOf,own,val,missing,readAt,total,perk,luck,lucky,raise,lower,needText,fresh,clean,autoPick};
})();
